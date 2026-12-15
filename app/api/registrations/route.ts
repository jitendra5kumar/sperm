import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { APP_CONFIG, calculatePriceBreakdown } from '../../../src/config/appConfig';
import {
  RegistrationModel,
  HealthQuestionnaireModel,
  PaymentModel,
} from '../../../server/models/schemas';
import { connectMongo } from '../../../lib/server/mongodb';
import { sendRegistrationConfirmationEmail } from '../../../server/mailer';

export const runtime = 'nodejs';

function normalizePhone(raw: string) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

function calculateAge(dob: string) {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

export async function POST(request: Request) {
  let screenshotPath: string | null = null;

  try {
    await connectMongo();
    const form = await request.formData();
    const screenshot = form.get('paymentScreenshot');
    const payloadText = String(form.get('payload') || '{}');
    const payload = JSON.parse(payloadText);

    if (!(screenshot instanceof File)) {
      return Response.json({ error: 'Payment Screenshot is required.' }, { status: 400 });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(screenshot.type)) {
      return Response.json({ error: 'Payment screenshot must be a JPG, PNG, or WEBP image.' }, { status: 400 });
    }
    if (screenshot.size > 5 * 1024 * 1024) {
      return Response.json({ error: 'Payment screenshot must be 5 MB or smaller.' }, { status: 400 });
    }

    const phone = normalizePhone(payload.phone);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return Response.json({ error: 'Please enter a valid 10-digit Indian mobile number.' }, { status: 400 });
    }

    const age = calculateAge(payload.dateOfBirth);
    if (age === null || age < APP_CONFIG.eligibility.minAge || age > APP_CONFIG.eligibility.maxAge) {
      return Response.json(
        { error: `Applicant age must be between ${APP_CONFIG.eligibility.minAge} and ${APP_CONFIG.eligibility.maxAge} years.` },
        { status: 400 }
      );
    }

    if (
      payload.knownInfections === 'yes' ||
      payload.recreationalDrugUse === 'yes' ||
      payload.alcoholStatus === 'heavy' ||
      payload.familyGeneticConditions === 'yes' ||
      payload.smokingStatus === 'regular'
    ) {
      return Response.json(
        { error: 'Applicant does not meet medical screening eligibility criteria.' },
        { status: 400 }
      );
    }

    const transactionId = String(payload.transactionId || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{8,24}$/.test(transactionId)) {
      return Response.json({ error: 'Invalid UPI Transaction ID / UTR format.' }, { status: 400 });
    }
    if (await PaymentModel.exists({ transactionId })) {
      return Response.json(
        { error: 'This UPI Transaction ID / UTR number has already been used.' },
        { status: 409 }
      );
    }

    const tier =
      APP_CONFIG.pricing.packages.find((item) => item.slug === payload.packageSlug) ||
      APP_CONFIG.pricing.packages[1];
    const breakdown = calculatePriceBreakdown(tier, Number(payload.sampleCount));

    const screenshotRoot = path.join(process.cwd(), 'server', 'private_uploads', 'payment-screenshots');
    await fs.mkdir(screenshotRoot, { recursive: true, mode: 0o700 });
    const extension =
      screenshot.type === 'image/png' ? '.png' : screenshot.type === 'image/webp' ? '.webp' : '.jpg';
    const filename = `upi-screenshot-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;
    screenshotPath = path.join(screenshotRoot, filename);
    await fs.writeFile(screenshotPath, Buffer.from(await screenshot.arrayBuffer()), { mode: 0o600 });

    const registration = await RegistrationModel.create({
      registrationCode: String(payload.registrationCode).trim(),
      fullName: String(payload.fullName).trim(),
      email: String(payload.email).trim().toLowerCase(),
      phone: `+91${phone}`,
      dateOfBirth: new Date(payload.dateOfBirth),
      ageYears: age,
      city: String(payload.city).trim(),
      state: String(payload.state).trim(),
      heightCm: Number(payload.heightCm),
      weightKg: Number(payload.weightKg),
      bloodGroup: payload.bloodGroup,
      education: String(payload.education).trim(),
      occupation: String(payload.occupation).trim(),
      packageSlug: tier.slug,
      packageName: tier.name,
      sampleCount: breakdown.sampleCount,
      payoutPerSample: breakdown.payoutPerSample,
      estimatedDonorPayout: breakdown.estimatedDonorPayout,
      registrationFee: breakdown.registrationFee,
      gstRatePercent: breakdown.gstRatePercent,
      gstAmount: breakdown.gstAmount,
      totalRegistrationPaid: breakdown.totalRegistrationPayable,
      status: 'Payment Under Verification',
    });

    try {
      await HealthQuestionnaireModel.create({
        registrationId: registration._id,
        medicalHistory: String(payload.medicalHistory || 'None').trim(),
        chronicConditions: payload.chronicConditions === 'yes',
        currentMedications: payload.currentMedications ? String(payload.currentMedications).trim() : null,
        smokingStatus: payload.smokingStatus,
        alcoholStatus: payload.alcoholStatus,
        recreationalDrugUse: payload.recreationalDrugUse === 'yes',
        familyGeneticConditions: payload.familyGeneticConditions === 'yes',
        geneticConditionDetails: payload.geneticConditionDetails || null,
        recentHighRiskTravel: payload.recentHighRiskTravel === 'yes',
        recentTravelDetails: payload.recentTravelDetails || null,
        knownInfections: payload.knownInfections === 'yes',
        isEligible: true,
      });

      await PaymentModel.create({
        registrationId: registration._id,
        amount: breakdown.totalRegistrationPayable,
        registrationFee: breakdown.registrationFee,
        gstAmount: breakdown.gstAmount,
        transactionId,
        screenshotPath: path.relative(process.cwd(), screenshotPath),
        status: 'Pending Verification',
      });
    } catch (error) {
      await Promise.allSettled([
        HealthQuestionnaireModel.deleteOne({ registrationId: registration._id }),
        PaymentModel.deleteOne({ registrationId: registration._id }),
        RegistrationModel.deleteOne({ _id: registration._id }),
      ]);
      if (screenshotPath) await fs.unlink(screenshotPath).catch(() => undefined);
      throw error;
    }

    const emailResult = await sendRegistrationConfirmationEmail({
      donorName: registration.fullName,
      email: registration.email,
      registrationCode: registration.registrationCode,
      packageName: tier.name,
      sampleCount: breakdown.sampleCount,
      estimatedDonorPayout: breakdown.estimatedDonorPayout,
      totalRegistrationPaid: breakdown.totalRegistrationPayable,
      transactionId,
    });

    return Response.json({
      receipt: {
        registrationUuid: String(registration._id),
        registrationCode: registration.registrationCode,
        donorName: registration.fullName,
        email: registration.email,
        phone: `+91 ${phone}`,
        packageName: tier.name,
        packageSlug: tier.slug,
        sampleCount: breakdown.sampleCount,
        payoutPerSample: breakdown.payoutPerSample,
        estimatedDonorPayout: breakdown.estimatedDonorPayout,
        registrationFee: breakdown.registrationFee,
        gstRatePercent: breakdown.gstRatePercent,
        gstAmount: breakdown.gstAmount,
        totalAmount: breakdown.totalRegistrationPayable,
        transactionId,
        registrationStatus: 'Payment Under Verification',
        paymentStatus: 'Pending Verification',
        submittedAtIso: new Date().toISOString(),
        emailSentNote: emailResult.note,
      },
    }, { status: 201 });
  } catch (error) {
    if (screenshotPath) await fs.unlink(screenshotPath).catch(() => undefined);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Registration submission failed.' },
      { status: 500 }
    );
  }
}
