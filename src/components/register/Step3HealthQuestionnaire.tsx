import Link from 'next/link';
import { ShieldAlert, Home, MessageSquareHeart } from 'lucide-react';
import { evaluateHealthEligibility } from '../../lib/validation';
import type { RegistrationFormData } from '../../types/donor';

interface Props {
  formData: RegistrationFormData;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
  stoppedIneligible: boolean;
  onResetIneligibleReview?: () => void;
}

export function Step3HealthQuestionnaire({
  formData,
  updateForm,
  stoppedIneligible,
}: Props) {
  const eligibility = evaluateHealthEligibility(formData);

  if (stoppedIneligible && !eligibility.eligible) {
    return (
      <div className="space-y-4 rounded-3xl border border-rose-200 bg-rose-50/70 p-5 animate-screen">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Unable to Proceed with Donor Registration
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            Thank you for answering honestly. Based on standard medical and Assisted
            Reproductive Technology safety guidelines, your responses indicate that
            you do not meet the current eligibility criteria for sperm donation:
          </p>
        </div>

        <ul className="space-y-2 rounded-2xl border border-rose-200/80 bg-white p-4 text-xs leading-relaxed text-rose-900">
          {eligibility.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <span className="mt-0.5 font-bold">•</span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs leading-relaxed text-slate-600">
          No registration fee has been charged and no health data has been submitted.
          If you believe a medical detail requires clarification from a clinician,
          please contact our confidential support desk.
        </p>

        <div className="space-y-2.5 pt-1">
          <Link
            href="/contact"
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 text-sm font-bold text-white shadow-xs"
          >
            <MessageSquareHeart className="h-4 w-4" />
            <span>Contact Medical Support</span>
          </Link>

          <Link
            href="/"
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"
          >
            <Home className="h-4 w-4" />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Health Questionnaire</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Please answer accurately. All medical disclosures are strictly confidential
          and verified during in-person laboratory screening.
        </p>
      </div>

      {/* Known Infections */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          1. Do you have any known history of HIV, Hepatitis B/C, Syphilis, HTLV, or
          active sexually transmitted infections? *
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(['no', 'yes'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => updateForm({ knownInfections: val })}
              className={`min-h-[48px] rounded-xl border text-sm font-semibold capitalize ${
                formData.knownInfections === val
                  ? val === 'no'
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-rose-600 bg-rose-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {val === 'no' ? 'No, None' : 'Yes'}
            </button>
          ))}
        </div>
      </div>

      {/* Family Genetic Conditions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          2. Any known hereditary or chromosomal genetic conditions in you or your
          immediate family (e.g. Thalassemia Major, Cystic Fibrosis, Sickle Cell)? *
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(['no', 'yes'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => updateForm({ familyGeneticConditions: val })}
              className={`min-h-[48px] rounded-xl border text-sm font-semibold ${
                formData.familyGeneticConditions === val
                  ? val === 'no'
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-rose-600 bg-rose-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {val === 'no' ? 'No Known Condition' : 'Yes'}
            </button>
          ))}
        </div>
      </div>

      {/* Smoking Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          3. Tobacco / Smoking Habits *
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: 'never', label: 'Never' },
            { value: 'occasional', label: 'Occasional' },
            { value: 'regular', label: 'Regular/Heavy' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                updateForm({
                  smokingStatus: opt.value as RegistrationFormData['smokingStatus'],
                })
              }
              className={`min-h-[48px] rounded-xl border px-2 text-xs font-semibold ${
                formData.smokingStatus === opt.value
                  ? opt.value === 'regular'
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Alcohol Use */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          4. Alcohol Consumption *
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: 'none', label: 'None' },
            { value: 'occasional', label: 'Social/Rare' },
            { value: 'heavy', label: 'Heavy/Daily' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                updateForm({
                  alcoholStatus: opt.value as RegistrationFormData['alcoholStatus'],
                })
              }
              className={`min-h-[48px] rounded-xl border px-2 text-xs font-semibold ${
                formData.alcoholStatus === opt.value
                  ? opt.value === 'heavy'
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recreational Drug Use */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          5. Any recreational, narcotic, or non-prescribed intravenous drug use? *
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(['no', 'yes'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => updateForm({ recreationalDrugUse: val })}
              className={`min-h-[48px] rounded-xl border text-sm font-semibold ${
                formData.recreationalDrugUse === val
                  ? val === 'no'
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-rose-600 bg-rose-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {val === 'no' ? 'No, Never' : 'Yes'}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Travel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          6. International travel to Zika/Malaria/outbreak-endemic regions in the past
          6 months? *
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(['no', 'yes'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => updateForm({ recentHighRiskTravel: val })}
              className={`min-h-[48px] rounded-xl border text-sm font-semibold ${
                formData.recentHighRiskTravel === val
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {val === 'no' ? 'No' : 'Yes'}
            </button>
          ))}
        </div>
        {formData.recentHighRiskTravel === 'yes' && (
          <input
            type="text"
            value={formData.recentTravelDetails}
            onChange={(e) => updateForm({ recentTravelDetails: e.target.value })}
            placeholder="Specify country/region & return month"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        )}
      </div>

      {/* Medical History & Medications */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800">
            7. Past Medical / Surgical History (write &ldquo;None&rdquo; if healthy) *
          </label>
          <textarea
            rows={2}
            value={formData.medicalHistory}
            onChange={(e) => updateForm({ medicalHistory: e.target.value })}
            placeholder="e.g. None, or appendectomy in 2019"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800">
            Current Medications / Supplements (Optional)
          </label>
          <input
            type="text"
            value={formData.currentMedications}
            onChange={(e) => updateForm({ currentMedications: e.target.value })}
            placeholder="e.g. Multivitamins, or None"
            className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
