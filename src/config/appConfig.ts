// ============================================================================
// SINGLE CENTRAL CONFIGURATION FILE
// Edit Brand Name, Age Limits, Registration Charge, Donor Payout Per Sample,
// GST, UPI ID, Payee Name, and Bank Account Details here.
// ============================================================================

export interface PackageTierConfig {
  slug: 'starter' | 'standard' | 'premium' | 'custom';
  name: string;
  tagline: string;
  minSamples: number;
  maxSamples: number;
  defaultSamples: number;
  registrationFeeInr: number; // One-time registration charge paid by the donor now
  payoutPerSampleInr: number; // Compensation amount the DONOR RECEIVES per sample
  isPopular?: boolean;
  isCustom?: boolean;
  features: string[];
}

export interface PriceBreakdown {
  sampleCount: number;
  // Donor Earnings (What the donor receives)
  payoutPerSample: number;
  estimatedDonorPayout: number;
  // Registration Charge (ONLY amount the donor pays now)
  registrationFee: number;
  gstRatePercent: number;
  gstAmount: number;
  totalRegistrationPayable: number;
}

export const APP_CONFIG = {
  // 1. Brand & Contact Identity
  brand: {
    name: 'Genesis Donor Care',
    subtitle: 'Confidential Reproductive & Donor Registry',
    supportEmail: 'care@yourbrandname.in',
    supportPhone: '+91 98765 43210',
    workingHours: 'Mon – Sat, 9:00 AM – 6:30 PM IST',
    cityLocation: 'Accredited Cryo-Preservation Network, India',
  },

  // 2. Eligibility Rules (Configurable age range)
  eligibility: {
    minAge: 18,
    maxAge: 45, // Default upper age limit (configurable)
    minHeightCm: 145,
    maxHeightCm: 220,
    minWeightKg: 45,
    maxWeightKg: 140,
  },

  // 3. Manual UPI Payment Details (No Payment Gateway)
  payment: {
    payeeName: 'Genesis Donor Care',
    upiId: 'in3win@axl',
    currency: 'INR',
  },

  // 4. Donor Packages: Per-Plan Registration Charge (₹200 to ₹500) + Donor Payout
  pricing: {
    gstRatePercent: 18, // GST applied ONLY on the registration charge
    packages: [
      {
        slug: 'starter',
        name: 'Starter',
        tagline: 'Donate 1–5 samples with lowest registration charge.',
        minSamples: 1,
        maxSamples: 5,
        defaultSamples: 3,
        registrationFeeInr: 200,
        payoutPerSampleInr: 2500,
        isPopular: false,
        features: [
          'Donate 1 to 5 Approved Samples',
          'Earn ₹2,500 Per Approved Sample',
          'One-Time Registration Charge: ₹200 + GST',
          'Free Fertility & Health Checkup at Clinic',
        ],
      },
      {
        slug: 'standard',
        name: 'Standard',
        tagline: 'Most chosen donor program with higher per-sample payout.',
        minSamples: 6,
        maxSamples: 15,
        defaultSamples: 10,
        registrationFeeInr: 300,
        payoutPerSampleInr: 3000,
        isPopular: true,
        features: [
          'Donate 6 to 15 Approved Samples',
          'Earn ₹3,000 Per Approved Sample',
          'One-Time Registration Charge: ₹300 + GST',
          'Free Complete Fertility & Blood Screening',
          'Direct Bank / UPI Payout After Screening',
        ],
      },
      {
        slug: 'premium',
        name: 'Premium',
        tagline: 'High compensation rate for committed 16–30 sample donors.',
        minSamples: 16,
        maxSamples: 30,
        defaultSamples: 20,
        registrationFeeInr: 400,
        payoutPerSampleInr: 3500,
        isPopular: false,
        features: [
          'Donate 16 to 30 Approved Samples',
          'Highest Payout: ₹3,500 Per Approved Sample',
          'One-Time Registration Charge: ₹400 + GST',
          'Comprehensive Wellness & Genetic Report',
          'Dedicated Donor Coordinator',
        ],
      },
      {
        slug: 'custom',
        name: 'Custom',
        tagline: 'Enter any custom quantity up to 60 samples.',
        minSamples: 1,
        maxSamples: 60,
        defaultSamples: 8,
        registrationFeeInr: 500,
        payoutPerSampleInr: 3000,
        isPopular: false,
        isCustom: true,
        features: [
          'Choose Custom Sample Quantity (1–60)',
          'Earn ₹3,000 Per Approved Sample',
          'One-Time Registration Charge: ₹500 + GST',
          'Flexible Multi-Visit Donation Schedule',
        ],
      },
    ] as PackageTierConfig[],
  },

  // 5. Mandatory Legal & Medical Disclaimer
  disclaimer:
    'Eligibility is subject to medical screening and applicable laws. All donor information is kept confidential.',
} as const;

export function calculatePriceBreakdown(
  pkg: PackageTierConfig,
  rawSampleCount: number
): PriceBreakdown {
  const sampleCount = Math.max(
    pkg.minSamples,
    Math.min(
      pkg.maxSamples,
      Math.floor(Number.isFinite(rawSampleCount) ? rawSampleCount : pkg.defaultSamples)
    )
  );

  // What the donor EARNS / RECEIVES
  const payoutPerSample = pkg.payoutPerSampleInr;
  const estimatedDonorPayout = payoutPerSample * sampleCount;

  // What the donor PAYS now (Registration Charge ONLY + GST)
  const registrationFee = pkg.registrationFeeInr;
  const gstRatePercent = APP_CONFIG.pricing.gstRatePercent;
  const gstAmount = Math.round(registrationFee * (gstRatePercent / 100));
  const totalRegistrationPayable = registrationFee + gstAmount;

  return {
    sampleCount,
    payoutPerSample,
    estimatedDonorPayout,
    registrationFee,
    gstRatePercent,
    gstAmount,
    totalRegistrationPayable,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildUpiDeepLink(totalAmount: number, registrationCode: string): string {
  const pa = encodeURIComponent(APP_CONFIG.payment.upiId);
  const pn = encodeURIComponent(APP_CONFIG.payment.payeeName);
  const am = totalAmount.toFixed(2);
  const cu = encodeURIComponent(APP_CONFIG.payment.currency);
  const tn = encodeURIComponent(`Donor Reg ${registrationCode}`);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=${cu}&tn=${tn}`;
}
