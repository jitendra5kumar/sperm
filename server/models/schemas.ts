import mongoose, { Schema, type InferSchemaType } from 'mongoose';

// 1. Packages Collection (Seeded with Starter, Standard, Premium)
const packageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    minSamples: { type: Number, required: true, min: 1 },
    maxSamples: { type: Number, required: true, min: 1 },
    defaultSamples: { type: Number, required: true, min: 1 },
    registrationFee: { type: Number, required: true, min: 0 }, // One-time registration charge paid by donor
    payoutPerSample: { type: Number, required: true, min: 0 }, // Compensation paid TO donor per sample
    isPopular: { type: Boolean, default: false },
    features: { type: [String], default: [] },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { collection: 'packages', timestamps: true }
);

// 2. Registrations Collection
// Review statuses in MongoDB Atlas / Compass:
// 'Payment Under Verification', 'Payment Verified', 'Payment Rejected', 'Approved', 'Rejected'
const registrationSchema = new Schema(
  {
    registrationCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    ageYears: { type: Number, required: true, min: 18, max: 60 },
    heightCm: { type: Number, required: true, min: 120, max: 240 },
    weightKg: { type: Number, required: true, min: 35, max: 200 },
    bloodGroup: {
      type: String,
      required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    packageSlug: { type: String, required: true },
    packageName: { type: String, required: true },
    sampleCount: { type: Number, required: true, min: 1 },
    // Donor Compensation (What donor earns)
    payoutPerSample: { type: Number, required: true, min: 0 },
    estimatedDonorPayout: { type: Number, required: true, min: 0 },
    // One-Time Registration Charge (What donor pays now)
    registrationFee: { type: Number, required: true, min: 0 },
    gstRatePercent: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    totalRegistrationPaid: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      required: true,
      enum: [
        'Payment Under Verification',
        'Payment Verified',
        'Payment Rejected',
        'Approved',
        'Rejected',
      ],
      default: 'Payment Under Verification',
    },
    adminNotes: { type: String, default: '' },
  },
  { collection: 'registrations', timestamps: true }
);

// 3. Health Questionnaires Collection
const healthQuestionnaireSchema = new Schema(
  {
    registrationId: {
      type: Schema.Types.ObjectId,
      ref: 'Registration',
      required: true,
      unique: true,
    },
    medicalHistory: { type: String, required: true, trim: true },
    chronicConditions: { type: Boolean, default: false },
    currentMedications: { type: String, default: null },
    smokingStatus: {
      type: String,
      required: true,
      enum: ['never', 'occasional', 'regular'],
    },
    alcoholStatus: {
      type: String,
      required: true,
      enum: ['none', 'occasional', 'heavy'],
    },
    recreationalDrugUse: { type: Boolean, required: true, default: false },
    familyGeneticConditions: { type: Boolean, required: true, default: false },
    geneticConditionDetails: { type: String, default: null },
    recentHighRiskTravel: { type: Boolean, required: true, default: false },
    recentTravelDetails: { type: String, default: null },
    knownInfections: { type: Boolean, required: true, default: false },
    isEligible: { type: Boolean, required: true, default: true },
  },
  { collection: 'health_questionnaires', timestamps: true }
);

// 4. Payments Collection (Unique Normalized Transaction ID / UTR)
const paymentSchema = new Schema(
  {
    registrationId: {
      type: Schema.Types.ObjectId,
      ref: 'Registration',
      required: true,
      unique: true,
    },
    amount: { type: Number, required: true, min: 1 }, // Total Registration Fee Paid
    registrationFee: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    transactionId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      unique: true,
      index: true,
    },
    screenshotPath: { type: String, default: null },
    status: {
      type: String,
      required: true,
      enum: ['Pending Verification', 'Payment Verified', 'Payment Rejected'],
      default: 'Pending Verification',
    },
    verifiedAt: { type: Date, default: null },
  },
  { collection: 'payments', timestamps: true }
);

// 5. Registration Progress Collection
const registrationProgressSchema = new Schema(
  {
    registrationUuid: { type: String, required: true, unique: true, trim: true },
    registrationCode: { type: String, required: true, trim: true },
    fullName: { type: String, default: '' , trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    currentStep: { type: Number, required: true, min: 1, max: 3 },
    maxStepReached: { type: Number, required: true, min: 1, max: 3 },
    stepName: { type: String, required: true, trim: true },
    status: {
      type: String,
      required: true,
      enum: ['In Progress', 'Submitted'],
      default: 'In Progress',
    },
  },
  { collection: 'registration_progress', timestamps: true }
);

// 6. Contact Messages Collection
const contactMessageSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: null },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { collection: 'contact_messages', timestamps: true }
);

export type PackageDoc = InferSchemaType<typeof packageSchema>;

export const PackageModel =
  mongoose.models.Package || mongoose.model('Package', packageSchema);
export const RegistrationModel =
  mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
export const HealthQuestionnaireModel =
  mongoose.models.HealthQuestionnaire ||
  mongoose.model('HealthQuestionnaire', healthQuestionnaireSchema);
export const PaymentModel =
  mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
export const RegistrationProgressModel =
  mongoose.models.RegistrationProgress ||
  mongoose.model('RegistrationProgress', registrationProgressSchema);
export const ContactMessageModel =
  mongoose.models.ContactMessage ||
  mongoose.model('ContactMessage', contactMessageSchema);
