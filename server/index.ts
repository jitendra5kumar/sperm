import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import {
  APP_CONFIG,
  calculatePriceBreakdown,
  type PackageTierConfig,
} from '../src/config/appConfig.ts';
import {
  PackageModel,
  RegistrationModel,
  HealthQuestionnaireModel,
  PaymentModel,
  ContactMessageModel,
  RegistrationProgressModel,
} from './models/schemas.ts';
import { seedDefaultPackages } from './seedPackages.ts';
import { sendRegistrationConfirmationEmail } from './mailer.ts';

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/donor_registry';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

let mongoConnected = false;

async function connectMongo(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.log(`[MongoDB] Connected to ${MONGODB_URI}`);
    const seeded = await seedDefaultPackages();
    console.log(`[MongoDB] Verified ${seeded} seeded sample packages.`);
  } catch (err) {
    mongoConnected = false;
    console.warn(
      `[MongoDB] Could not connect yet to ${MONGODB_URI}. Ensure mongod or MongoDB Atlas URI is active.`,
      err instanceof Error ? err.message : err
    );
  }
}

mongoose.connection.on('connected', () => {
  mongoConnected = true;
});
mongoose.connection.on('disconnected', () => {
  mongoConnected = false;
});

function normalizeIndianPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

function calculateAgeYears(dobIso: string): number | null {
  const birth = new Date(dobIso);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

function requireMongo(_req: Request, res: Response, next: NextFunction) {
  if (!mongoConnected || mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error:
        'MongoDB is not connected. Start MongoDB locally or set MONGODB_URI in .env.',
    });
    return;
  }
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'mongodb',
    mongoConnected: mongoConnected && mongoose.connection.readyState === 1,
  });
});

app.get('/api/packages', async (_req, res) => {
  if (!mongoConnected || mongoose.connection.readyState !== 1) {
    res.json({ packages: APP_CONFIG.pricing.packages, source: 'config' });
    return;
  }

  try {
    const rows = await PackageModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean();

    if (!rows.length) {
      res.json({ packages: APP_CONFIG.pricing.packages, source: 'config' });
      return;
    }

    const mapped: PackageTierConfig[] = rows.map((row) => {
      const fallbackTier =
        APP_CONFIG.pricing.packages.find((p) => p.slug === row.slug) ||
        APP_CONFIG.pricing.packages[0];

      return {
        slug: row.slug as PackageTierConfig['slug'],
        name: String(row.name).replace(/\s*Package$/i, ''),
        tagline: row.tagline,
        minSamples: row.minSamples,
        maxSamples: row.maxSamples,
        defaultSamples: row.defaultSamples,
        registrationFeeInr:
          typeof row.registrationFee === 'number'
            ? row.registrationFee
            : fallbackTier.registrationFeeInr,
        payoutPerSampleInr:
          typeof row.payoutPerSample === 'number'
            ? row.payoutPerSample
            : fallbackTier.payoutPerSampleInr,
        isPopular: Boolean(row.isPopular),
        features: Array.isArray(row.features) ? row.features.map(String) : [],
      };
    });

    if (!mapped.some((p) => p.slug === 'custom')) {
      const customTier = APP_CONFIG.pricing.packages.find((p) => p.slug === 'custom');
      if (customTier) mapped.push(customTier);
    }

    res.json({ packages: mapped, source: 'mongodb' });
  } catch {
    res.json({ packages: APP_CONFIG.pricing.packages, source: 'config' });
  }
});

app.get('/api/payments/check-utr', requireMongo, async (req, res) => {
  try {
    const rawUtr = String(req.query.transactionId || '')
      .trim()
      .toUpperCase();
    if (!rawUtr) {
      res.json({ used: false });
      return;
    }
    const existing = await PaymentModel.exists({ transactionId: rawUtr });
    res.json({ used: Boolean(existing) });
  } catch {
    res.status(500).json({ error: 'Unable to check transaction ID.' });
  }
});

app.post(
  '/api/registrations',
  requireMongo,
  async (req: Request, res: Response) => {
    try {
      const payload = req.body || {};
      const normalizedPhone = normalizeIndianPhone(payload.phone);

      if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
        res.status(400).json({
          error: 'Please enter a valid 10-digit Indian mobile number.',
        });
        return;
      }

      const ageYears = calculateAgeYears(payload.dateOfBirth);
      const { minAge, maxAge } = APP_CONFIG.eligibility;
      if (ageYears === null || ageYears < minAge || ageYears > maxAge) {
        res.status(400).json({
          error: `Applicant age must be between ${minAge} and ${maxAge} years.`,
        });
        return;
      }

      const normalizedUtr = String(payload.transactionId || '')
        .trim()
        .toUpperCase();
      if (!/^[A-Z0-9]{8,24}$/.test(normalizedUtr)) {
        res.status(400).json({
          error: 'Invalid UPI Transaction ID / UTR format.',
        });
        return;
      }

      const utrTaken = await PaymentModel.exists({ transactionId: normalizedUtr });
      if (utrTaken) {
        res.status(409).json({
          error:
            'This UPI Transaction ID / UTR number has already been used. Duplicate transaction IDs are not allowed.',
        });
        return;
      }

      const tierConfig =
        APP_CONFIG.pricing.packages.find((p) => p.slug === payload.packageSlug) ||
        APP_CONFIG.pricing.packages[1];
      const breakdown = calculatePriceBreakdown(
        tierConfig,
        Number(payload.sampleCount)
      );

      const registrationDoc = await RegistrationModel.create({
        registrationCode: String(payload.registrationCode).trim(),
        fullName: String(payload.fullName).trim(),
        email: String(payload.email).trim().toLowerCase(),
        phone: `+91${normalizedPhone}`,
        dateOfBirth: new Date(payload.dateOfBirth),
        ageYears,
        heightCm: Number(payload.heightCm),
        weightKg: Number(payload.weightKg),
        bloodGroup: payload.bloodGroup,
        packageSlug: tierConfig.slug,
        packageName: tierConfig.name,
        sampleCount: breakdown.sampleCount,
        payoutPerSample: breakdown.payoutPerSample,
        estimatedDonorPayout: breakdown.estimatedDonorPayout,
        registrationFee: breakdown.registrationFee,
        gstRatePercent: breakdown.gstRatePercent,
        gstAmount: breakdown.gstAmount,
        totalRegistrationPaid: breakdown.totalRegistrationPayable,
        status: 'Payment Under Verification',
      });

      await RegistrationProgressModel.findOneAndUpdate(
        { registrationUuid: String(payload.registrationUuid || '').trim() },
        {
          $set: {
            registrationUuid: String(payload.registrationUuid || '').trim(),
            registrationCode: String(payload.registrationCode).trim(),
            fullName: String(payload.fullName).trim(),
            email: String(payload.email).trim().toLowerCase(),
            phone: `+91${normalizedPhone}`,
            currentStep: 3,
            maxStepReached: 3,
            stepName: 'UPI Payment',
            status: 'Submitted',
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );

      try {
        await PaymentModel.create({
          registrationId: registrationDoc._id,
          amount: breakdown.totalRegistrationPayable,
          registrationFee: breakdown.registrationFee,
          gstAmount: breakdown.gstAmount,
          transactionId: normalizedUtr,
          status: 'Pending Verification',
        });
      } catch (innerErr: unknown) {
        await Promise.allSettled([
          HealthQuestionnaireModel.deleteOne({ registrationId: registrationDoc._id }),
          PaymentModel.deleteOne({ registrationId: registrationDoc._id }),
          RegistrationModel.deleteOne({ _id: registrationDoc._id }),
        ]);

        if (
          typeof innerErr === 'object' &&
          innerErr !== null &&
          'code' in innerErr &&
          (innerErr as { code?: number }).code === 11000
        ) {
          res.status(409).json({
            error:
              'This UPI Transaction ID / UTR number has already been submitted. Duplicate UTRs are not permitted.',
          });
          return;
        }
        throw innerErr;
      }

      const emailResult = await sendRegistrationConfirmationEmail({
        donorName: registrationDoc.fullName,
        email: registrationDoc.email,
        registrationCode: registrationDoc.registrationCode,
        packageName: tierConfig.name,
        sampleCount: breakdown.sampleCount,
        estimatedDonorPayout: breakdown.estimatedDonorPayout,
        totalRegistrationPaid: breakdown.totalRegistrationPayable,
        transactionId: normalizedUtr,
      });

      res.status(201).json({
        receipt: {
          registrationUuid: String(registrationDoc._id),
          registrationCode: registrationDoc.registrationCode,
          donorName: registrationDoc.fullName,
          email: registrationDoc.email,
          phone: `+91 ${normalizedPhone}`,
          packageName: tierConfig.name,
          packageSlug: tierConfig.slug,
          sampleCount: breakdown.sampleCount,
          payoutPerSample: breakdown.payoutPerSample,
          estimatedDonorPayout: breakdown.estimatedDonorPayout,
          registrationFee: breakdown.registrationFee,
          gstRatePercent: breakdown.gstRatePercent,
          gstAmount: breakdown.gstAmount,
          totalAmount: breakdown.totalRegistrationPayable,
          transactionId: normalizedUtr,
          registrationStatus: 'Payment Under Verification',
          paymentStatus: 'Pending Verification',
          submittedAtIso: new Date().toISOString(),
          emailSentNote: emailResult.note,
        },
      });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Registration submission failed.',
      });
    }
  }
);

app.post('/api/registrations/progress', requireMongo, async (req, res) => {
  try {
    const payload = req.body || {};
    const registrationUuid = String(payload.registrationUuid || '').trim();
    const registrationCode = String(payload.registrationCode || '').trim();
    const currentStep = Number(payload.currentStep);
    if (!registrationUuid || !registrationCode) {
      res.status(400).json({ error: 'Registration identifiers are required.' });
      return;
    }
    if (!Number.isInteger(currentStep) || currentStep < 1 || currentStep > 3) {
      res.status(400).json({ error: 'Invalid registration step.' });
      return;
    }

    await RegistrationProgressModel.findOneAndUpdate(
      { registrationUuid },
      {
        $set: {
          registrationCode,
          fullName: String(payload.fullName || '').trim(),
          email: String(payload.email || '').trim().toLowerCase(),
          phone: String(payload.phone || '').trim(),
          currentStep,
          stepName:
            currentStep === 1
              ? 'Basic Details'
              : currentStep === 2
                ? 'Select Package'
                : 'UPI Payment',
          status: payload.status === 'Submitted' ? 'Submitted' : 'In Progress',
        },
        $max: { maxStepReached: currentStep },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to save registration progress.',
    });
  }
});

app.post('/api/contact', requireMongo, async (req, res) => {
  try {
    const { fullName, email, phone, subject, message } = req.body || {};
    if (!fullName || String(fullName).trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (
      !email ||
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(email).trim())
    ) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!message || String(message).trim().length < 10) {
      res.status(400).json({
        error: 'Please enter a message of at least 10 characters.',
      });
      return;
    }

    await ContactMessageModel.create({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : null,
      subject: String(subject || 'General Inquiry').trim(),
      message: String(message).trim(),
    });

    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not save message.',
    });
  }
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error) {
    res.status(400).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Unexpected server error.' });
});

connectMongo().finally(() => {
  app.listen(PORT, () => {
    console.log(`[API Server] Running on http://localhost:${PORT}`);
  });
});
