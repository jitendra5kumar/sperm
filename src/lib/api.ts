import { APP_CONFIG, type PackageTierConfig } from '../config/appConfig';
import { normalizeIndianPhone } from './validation';
import type { RegistrationFormData, SubmissionReceipt } from '../types/donor';

const API_BASE = '';

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function fetchAvailablePackages(): Promise<PackageTierConfig[]> {
  try {
    const res = await fetch(`${API_BASE}/api/packages`);
    if (!res.ok) return APP_CONFIG.pricing.packages;
    const data = (await res.json()) as { packages?: PackageTierConfig[] };
    if (Array.isArray(data.packages) && data.packages.length > 0) {
      return data.packages;
    }
    return APP_CONFIG.pricing.packages;
  } catch {
    return APP_CONFIG.pricing.packages;
  }
}

export async function isTransactionIdAlreadyUsed(
  rawUtr: string
): Promise<boolean> {
  const normalizedUtr = rawUtr.trim().toUpperCase();
  if (!normalizedUtr) return false;

  const res = await fetch(
    `${API_BASE}/api/payments/check-utr?transactionId=${encodeURIComponent(
      normalizedUtr
    )}`
  );
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(
      String(data.error || 'Unable to verify transaction ID with database.')
    );
  }
  return Boolean(data.used);
}

export async function submitCompleteRegistration(
  form: RegistrationFormData,
  selectedPkg: PackageTierConfig
): Promise<SubmissionReceipt> {
  if (!form.paymentScreenshotFile) {
    throw new Error('Payment screenshot is missing.');
  }

  const multipart = new FormData();
  multipart.append('paymentScreenshot', form.paymentScreenshotFile);

  const jsonPayload = {
    registrationCode: form.registrationCode,
    fullName: form.fullName.trim(),
    email: form.email.trim().toLowerCase(),
    phone: normalizeIndianPhone(form.phone),
    dateOfBirth: form.dateOfBirth,
    city: form.city.trim(),
    state: form.state.trim(),
    heightCm: Number(form.heightCm),
    weightKg: Number(form.weightKg),
    bloodGroup: form.bloodGroup,
    education: form.education.trim(),
    occupation: form.occupation.trim(),
    medicalHistory: form.medicalHistory.trim(),
    chronicConditions: form.chronicConditions,
    currentMedications: form.currentMedications.trim(),
    smokingStatus: form.smokingStatus,
    alcoholStatus: form.alcoholStatus,
    recreationalDrugUse: form.recreationalDrugUse,
    familyGeneticConditions: form.familyGeneticConditions,
    geneticConditionDetails: form.geneticConditionDetails.trim(),
    recentHighRiskTravel: form.recentHighRiskTravel,
    recentTravelDetails: form.recentTravelDetails.trim(),
    knownInfections: form.knownInfections,
    packageSlug: selectedPkg.slug,
    sampleCount: form.sampleCount,
    transactionId: form.transactionId.trim().toUpperCase(),
  };

  multipart.append('payload', JSON.stringify(jsonPayload));

  const res = await fetch(`${API_BASE}/api/registrations`, {
    method: 'POST',
    body: multipart,
  });

  const data = await parseJsonSafe(res);
  if (!res.ok || !data.receipt) {
    throw new Error(
      String(data.error || 'Failed to save registration in MongoDB.')
    );
  }

  return data.receipt as SubmissionReceipt;
}

export async function submitContactMessage(payload: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Unable to submit message.'));
  }
}
