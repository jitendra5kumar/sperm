export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type SmokingStatus = 'never' | 'occasional' | 'regular';
export type AlcoholStatus = 'none' | 'occasional' | 'heavy';

export interface RegistrationFormData {
  // Pre-assigned identifiers for session
  registrationUuid: string;
  registrationCode: string;

  // Step 1: Basic Details
  fullName: string;
  email: string;
  phone: string;

  // Step 2: Personal Details
  dateOfBirth: string;
  city: string;
  state: string;
  heightCm: string;
  weightKg: string;
  bloodGroup: BloodGroup | '';
  education: string;
  occupation: string;

  // Step 3: Health Questionnaire
  medicalHistory: string;
  chronicConditions: 'no' | 'yes' | '';
  currentMedications: string;
  smokingStatus: SmokingStatus | '';
  alcoholStatus: AlcoholStatus | '';
  recreationalDrugUse: 'no' | 'yes' | '';
  familyGeneticConditions: 'no' | 'yes' | '';
  geneticConditionDetails: string;
  recentHighRiskTravel: 'no' | 'yes' | '';
  recentTravelDetails: string;
  knownInfections: 'no' | 'yes' | '';

  // Step 4: Package Selection
  packageSlug: 'starter' | 'standard' | 'premium' | 'custom';
  sampleCount: number;

  // Step 6: Custom Payment Proof
  transactionId: string;
  paymentScreenshotFile: File | null;
}

export interface SubmissionReceipt {
  registrationUuid: string;
  registrationCode: string;
  donorName: string;
  email: string;
  phone: string;
  packageName: string;
  packageSlug: string;
  sampleCount: number;
  // Donor Earnings
  payoutPerSample: number;
  estimatedDonorPayout: number;
  // Registration Charge Paid
  registrationFee: number;
  gstRatePercent: number;
  gstAmount: number;
  totalAmount: number; // Total Registration Fee Paid (registrationFee + gstAmount)
  transactionId: string;
  registrationStatus: 'Payment Under Verification';
  paymentStatus: 'Pending Verification';
  submittedAtIso: string;
  emailSentNote: string;
}
