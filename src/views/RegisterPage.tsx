'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import {
  calculateAgeFromDob,
  evaluateHealthEligibility,
  isValidEmail,
  isValidIndianPhone,
  isValidUtr,
  validateDocumentFile,
} from '../lib/validation';
import {
  isTransactionIdAlreadyUsed,
  submitCompleteRegistration,
} from '../lib/api';
import { useRegistration } from '../context/RegistrationContext';
import { useToast } from '../context/ToastContext';
import { Step1BasicDetails } from '../components/register/Step1BasicDetails';
import { Step2PersonalDetails } from '../components/register/Step2PersonalDetails';
import { Step3HealthQuestionnaire } from '../components/register/Step3HealthQuestionnaire';
import { Step6PackageSelection } from '../components/register/Step6PackageSelection';
import { Step7CustomPayment } from '../components/register/Step7CustomPayment';

const STEP_TITLES = [
  'Basic Details',
  'Personal Profile',
  'Health Screening',
  'Select Package',
  'UPI Payment',
];

const TOTAL_STEPS = STEP_TITLES.length; // 5 steps

export function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    packages,
    formData,
    currentStep,
    setCurrentStep,
    updateForm,
    resetRegistration,
    setLastReceipt,
  } = useRegistration();

  const [stepError, setStepError] = useState<string | null>(null);
  const [stoppedIneligible, setStoppedIneligible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const safeStep = Math.min(TOTAL_STEPS, Math.max(1, currentStep));

  const selectedPkg =
    packages.find((p) => p.slug === formData.packageSlug) ||
    packages[1] ||
    packages[0];

  const validateCurrentStep = (): string | null => {
    if (safeStep === 1) {
      if (formData.fullName.trim().length < 2) {
        return 'Please enter your full name.';
      }
      if (!isValidEmail(formData.email)) {
        return 'Please enter a valid email address.';
      }
      if (!isValidIndianPhone(formData.phone)) {
        return 'Please enter a valid 10-digit mobile number.';
      }
    }

    if (safeStep === 2) {
      if (!formData.dateOfBirth) {
        return 'Please select your date of birth.';
      }
      const age = calculateAgeFromDob(formData.dateOfBirth);
      const { minAge, maxAge, minHeightCm, maxHeightCm, minWeightKg, maxWeightKg } =
        APP_CONFIG.eligibility;
      if (age === null || age < minAge || age > maxAge) {
        return `Applicants must be between ${minAge} and ${maxAge} years old.`;
      }
      if (formData.city.trim().length < 2) {
        return 'Please enter your city.';
      }
      if (!formData.state) {
        return 'Please select your state.';
      }
      const h = Number(formData.heightCm);
      if (!Number.isFinite(h) || h < minHeightCm || h > maxHeightCm) {
        return `Please enter a valid height between ${minHeightCm} and ${maxHeightCm} cm.`;
      }
      const w = Number(formData.weightKg);
      if (!Number.isFinite(w) || w < minWeightKg || w > maxWeightKg) {
        return `Please enter a valid weight between ${minWeightKg} and ${maxWeightKg} kg.`;
      }
      if (!formData.bloodGroup) {
        return 'Please select your blood group.';
      }
      if (!formData.education) {
        return 'Please select your highest education.';
      }
      if (formData.occupation.trim().length < 2) {
        return 'Please enter your occupation.';
      }
    }

    if (safeStep === 3) {
      if (
        !formData.knownInfections ||
        !formData.familyGeneticConditions ||
        !formData.smokingStatus ||
        !formData.alcoholStatus ||
        !formData.recreationalDrugUse ||
        !formData.recentHighRiskTravel
      ) {
        return 'Please answer all health questionnaire items.';
      }
      if (
        formData.recentHighRiskTravel === 'yes' &&
        formData.recentTravelDetails.trim().length < 2
      ) {
        return 'Please specify your recent international travel details.';
      }
      if (formData.medicalHistory.trim().length < 2) {
        return 'Please enter your past medical history (or write "None").';
      }
    }

    if (safeStep === 4) {
      if (
        formData.sampleCount < selectedPkg.minSamples ||
        formData.sampleCount > selectedPkg.maxSamples
      ) {
        return `Sample count for ${selectedPkg.name} must be between ${selectedPkg.minSamples} and ${selectedPkg.maxSamples}.`;
      }
    }

    return null;
  };

  const handleNext = () => {
    setStepError(null);
    const err = validateCurrentStep();
    if (err) {
      setStepError(err);
      showToast(err, 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (safeStep === 3) {
      const healthCheck = evaluateHealthEligibility(formData);
      if (!healthCheck.eligible) {
        setStoppedIneligible(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setCurrentStep(Math.min(TOTAL_STEPS, safeStep + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStepError(null);
    if (stoppedIneligible) {
      setStoppedIneligible(false);
      return;
    }
    setCurrentStep(Math.max(1, safeStep - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = async () => {
    setStepError(null);

    if (!formData.transactionId.trim()) {
      const msg = 'Please enter your UPI Transaction ID / UTR number.';
      setStepError(msg);
      showToast(msg, 'error');
      return;
    }

    if (!isValidUtr(formData.transactionId)) {
      const msg =
        'Please enter a valid UTR / UPI Transaction ID (8–24 letters or digits).';
      setStepError(msg);
      showToast(msg, 'error');
      return;
    }

    const screenErr = validateDocumentFile(
      formData.paymentScreenshotFile,
      false,
      'Payment Screenshot'
    );
    if (screenErr) {
      setStepError(screenErr);
      showToast(screenErr, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const duplicate = await isTransactionIdAlreadyUsed(formData.transactionId);
      if (duplicate) {
        const dupMsg =
          'This Transaction ID / UTR has already been used. Please enter a unique transaction reference.';
        setStepError(dupMsg);
        showToast(dupMsg, 'error');
        setSubmitting(false);
        return;
      }

      const receipt = await submitCompleteRegistration(formData, selectedPkg);
      setLastReceipt(receipt);
      resetRegistration();
      showToast('Registration submitted successfully!', 'success');
      router.push('/success');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Submission failed. Please verify your connection and try again.';
      setStepError(msg);
      showToast(msg, 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = Math.round((safeStep / TOTAL_STEPS) * 100);

  return (
    <>
      <div className="px-4 pt-3 pb-6">
        {/* Top Multi-Step Progress Bar */}
        <div className="mb-4 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-sky-700">
              Step {safeStep} of {TOTAL_STEPS} • {STEP_TITLES[safeStep - 1]}
            </span>
            <span className="font-semibold text-slate-500">{progressPercent}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-sky-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Inline Validation Banner */}
        {stepError && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{stepError}</span>
          </div>
        )}

        {/* Active Step Screen */}
        <div key={safeStep} className="animate-screen">
          {safeStep === 1 && (
            <Step1BasicDetails formData={formData} updateForm={updateForm} />
          )}
          {safeStep === 2 && (
            <Step2PersonalDetails formData={formData} updateForm={updateForm} />
          )}
          {safeStep === 3 && (
            <Step3HealthQuestionnaire
              formData={formData}
              updateForm={updateForm}
              stoppedIneligible={stoppedIneligible}
            />
          )}
          {safeStep === 4 && (
            <Step6PackageSelection
              packages={packages}
              formData={formData}
              updateForm={updateForm}
            />
          )}
          {safeStep === 5 && (
            <Step7CustomPayment
              selectedPkg={selectedPkg}
              formData={formData}
              updateForm={updateForm}
            />
          )}
        </div>
      </div>

      {/* Viewport-Docked Bottom Action Bar */}
      {!stoppedIneligible && (
        <div className="fixed bottom-16 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-slate-200 bg-white/98 px-4 py-3 backdrop-blur-md shadow-[0_-6px_20px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-2.5">
            {safeStep > 1 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleBack}
                className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 disabled:opacity-50 active:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            )}

            {safeStep < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-sm active:bg-sky-700"
              >
                <span>{safeStep === 4 ? 'Proceed to Payment' : 'Continue'}</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-base font-bold text-white shadow-sm disabled:opacity-60 active:bg-emerald-700"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Submitting Proof...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Submit Registration</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
