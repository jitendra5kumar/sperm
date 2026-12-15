import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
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
} from './models/schemas.ts';
import { seedDefaultPackages } from './seedPackages.ts';
import { sendRegistrationConfirmationEmail } from './mailer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/donor_registry';

// Private upload directory for payment screenshots (strictly outside public/dist and NEVER mounted via express.static)
const PRIVATE_ROOT = path.join(__dirname, 'private_uploads');
const SCREENSHOTS_DIR = path.join(PRIVATE_ROOT, 'payment-screenshots');

for (const dir of [PRIVATE_ROOT, SCREENSHOTS_DIR]) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Track MongoDB connection status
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

// Configure Multer for private payment screenshot storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, SCREENSHOTS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path
      .extname(file.originalname || '.jpg')
      .toLowerCase()
      .replace(/[^.a-z0-9]/g, '');
    const safeExt = ext || '.jpg';
    const uniqueName = `upi-screenshot-${Date.now()}-${crypto
      .randomBytes(6)
      .toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const imageMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (file.fieldname === 'paymentScreenshot' && imageMimes.includes(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Payment screenshot must be a JPG, PNG, or WEBP image.'));
  },
});

function removeFileSafe(filePath?: string) {
  if (filePath) {
    fs.unlink(filePath, () => {});
  }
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

// ----------------------------------------------------------------------------
// PUBLIC API ROUTES
// Note: Sensitive collections (registrations, health_questionnaires,
// payments, contact_messages) are WRITE-ONLY. No GET endpoints expose user data.
// ----------------------------------------------------------------------------

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'mongodb',
    mongoConnected: mongoConnected && mongoose.connection.readyState === 1,
  });
});

// 1. Fetch Seeded Sample Packages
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

// 2. Duplicate UTR Check (Boolean only — zero PII exposed)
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

// 3. Submit Complete Registration, Health Questionnaire & Registration Fee Proof
app.post(
  '/api/registrations',
  requireMongo,
  upload.single('paymentScreenshot'),
  async (req: Request, res: Response) => {
    const screenshotFile = req.file;

    try {
      if (!screenshotFile) {
        res.status(400).json({
          error: 'Payment Screenshot is required.',
        });
        return;
      }

      const payload = JSON.parse(req.body?.payload || '{}');
      const normalizedPhone = normalizeIndianPhone(payload.phone);

      if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
        removeFileSafe(screenshotFile.path);
        res.status(400).json({
          error: 'Please enter a valid 10-digit Indian mobile number.',
        });
        return;
      }

      const ageYears = calculateAgeYears(payload.dateOfBirth);
      const { minAge, maxAge } = APP_CONFIG.eligibility;
      if (ageYears === null || ageYears < minAge || ageYears > maxAge) {
        removeFileSafe(screenshotFile.path);
        res.status(400).json({
          error: `Applicant age must be between ${minAge} and ${maxAge} years.`,
        });
        return;
      }

      // Enforce health eligibility rules server-side as well
      if (
        payload.knownInfections === 'yes' ||
        payload.recreationalDrugUse === 'yes' ||
        payload.alcoholStatus === 'heavy' ||
        payload.familyGeneticConditions === 'yes' ||
        payload.smokingStatus === 'regular'
      ) {
        removeFileSafe(screenshotFile.path);
        res.status(400).json({
          error: 'Applicant does not meet medical screening eligibility criteria.',
        });
        return;
      }

      const normalizedUtr = String(payload.transactionId || '')
        .trim()
        .toUpperCase();
      if (!/^[A-Z0-9]{8,24}$/.test(normalizedUtr)) {
        removeFileSafe(screenshotFile.path);
        res.status(400).json({
          error: 'Invalid UPI Transaction ID / UTR format.',
        });
        return;
      }

      const utrTaken = await PaymentModel.exists({ transactionId: normalizedUtr });
      if (utrTaken) {
        removeFileSafe(screenshotFile.path);
        res.status(409).json({
          error:
            'This UPI Transaction ID / UTR number has already been used. Duplicate transaction IDs are not allowed.',
        });
        return;
      }

      // Compute authoritative donor payout & registration charge on server
      const tierConfig =
        APP_CONFIG.pricing.packages.find((p) => p.slug === payload.packageSlug) ||
        APP_CONFIG.pricing.packages[1];
      const breakdown = calculatePriceBreakdown(
        tierConfig,
        Number(payload.sampleCount)
      );

      // 1. Insert Registration
      const registrationDoc = await RegistrationModel.create({
        registrationCode: String(payload.registrationCode).trim(),
        fullName: String(payload.fullName).trim(),
        email: String(payload.email).trim().toLowerCase(),
        phone: `+91${normalizedPhone}`,
        dateOfBirth: new Date(payload.dateOfBirth),
        ageYears,
        city: String(payload.city).trim(),
        state: String(payload.state).trim(),
        heightCm: Number(payload.heightCm),
        weightKg: Number(payload.weightKg),
        bloodGroup: payload.bloodGroup,
        education: String(payload.education).trim(),
        occupation: String(payload.occupation).trim(),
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

      try {
        // 2. Insert Health Questionnaire
        await HealthQuestionnaireModel.create({
          registrationId: registrationDoc._id,
          medicalHistory: String(payload.medicalHistory || 'None').trim(),
          chronicConditions: payload.chronicConditions === 'yes',
          currentMedications: payload.currentMedications
            ? String(payload.currentMedications).trim()
            : null,
          smokingStatus: payload.smokingStatus,
          alcoholStatus: payload.alcoholStatus,
          recreationalDrugUse: false,
          familyGeneticConditions: false,
          geneticConditionDetails: payload.geneticConditionDetails || null,
          recentHighRiskTravel: payload.recentHighRiskTravel === 'yes',
          recentTravelDetails: payload.recentTravelDetails || null,
          knownInfections: false,
          isEligible: true,
        });

        // 3. Insert Registration Fee Payment Proof Record
        await PaymentModel.create({
          registrationId: registrationDoc._id,
          amount: breakdown.totalRegistrationPayable,
          registrationFee: breakdown.registrationFee,
          gstAmount: breakdown.gstAmount,
          transactionId: normalizedUtr,
          screenshotPath: path.relative(__dirname, screenshotFile.path),
          status: 'Pending Verification',
        });
      } catch (innerErr: unknown) {
        await Promise.allSettled([
          HealthQuestionnaireModel.deleteOne({ registrationId: registrationDoc._id }),
          PaymentModel.deleteOne({ registrationId: registrationDoc._id }),
          RegistrationModel.deleteOne({ _id: registrationDoc._id }),
        ]);
        removeFileSafe(screenshotFile.path);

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

      // 4. Trigger Post-Submission Confirmation Email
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
      removeFileSafe(screenshotFile?.path);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Registration submission failed.',
      });
    }
  }
);

// 4. Submit Confidential Contact Form Message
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

// Multer & global error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Uploaded file exceeds the 5 MB maximum limit.' });
      return;
    }
    res.status(400).json({ error: err.message });
    return;
  }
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
