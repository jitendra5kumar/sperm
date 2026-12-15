import { APP_CONFIG } from '../config/appConfig';
import type { RegistrationFormData } from '../types/donor';

export function calculateAgeFromDob(dobIso: string): number | null {
  if (!dobIso) return null;
  const birth = new Date(dobIso);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidIndianPhone(raw: string): boolean {
  const normalized = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(email: string): boolean {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim());
}

export function isValidUtr(raw: string): boolean {
  const trimmed = raw.trim();
  // Standard Indian UPI UTR is 12 digits; bank IMPS/NEFT/UPI refs can be 8-22 alphanumeric characters
  return /^[A-Za-z0-9]{8,24}$/.test(trimmed);
}

export interface HealthEligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function evaluateHealthEligibility(data: RegistrationFormData): HealthEligibilityResult {
  const reasons: string[] = [];

  if (data.knownInfections === 'yes') {
    reasons.push(
      'Known infectious conditions (such as HIV, Hepatitis B/C, Syphilis, HTLV, or active STIs) prevent registration under medical safety protocols.'
    );
  }

  if (data.recreationalDrugUse === 'yes') {
    reasons.push(
      'Current or past recreational / intravenous substance use does not meet clinical donor safety guidelines.'
    );
  }

  if (data.alcoholStatus === 'heavy') {
    reasons.push(
      'Heavy alcohol use or dependency makes applicants ineligible under donor screening criteria.'
    );
  }

  if (data.familyGeneticConditions === 'yes') {
    reasons.push(
      'Known hereditary or chromosomal genetic conditions in immediate family history preclude donor eligibility.'
    );
  }

  if (data.smokingStatus === 'regular') {
    reasons.push(
      'Regular or heavy tobacco use significantly impacts sample parameters and disqualifies initial donor registration.'
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function validateDocumentFile(
  file: File | null,
  allowPdf: boolean,
  label: string
): string | null {
  if (!file) {
    return `Please upload your ${label}.`;
  }
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxBytes) {
    return `${label} must be smaller than 5 MB.`;
  }
  const allowedMimes = allowPdf
    ? ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    : ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedMimes.includes(file.type)) {
    return allowPdf
      ? `${label} must be a JPG, PNG, WEBP image, or PDF document.`
      : `${label} must be a JPG, PNG, or WEBP image.`;
  }
  return null;
}

export function generateRegistrationCode(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomValues = new Uint32Array(5);
  crypto.getRandomValues(randomValues);
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[randomValues[i] % chars.length];
  }
  return `DNR-${yyyy}${mm}${dd}-${suffix}`;
}

export function getAgeRangeSummary(): string {
  return `${APP_CONFIG.eligibility.minAge} to ${APP_CONFIG.eligibility.maxAge} years`;
}
