import { APP_CONFIG } from '../../config/appConfig';
import { calculateAgeFromDob } from '../../lib/validation';
import type { BloodGroup, RegistrationFormData } from '../../types/donor';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Other State / UT',
];

const BLOOD_GROUPS: BloodGroup[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

const EDUCATION_LEVELS = [
  'Higher Secondary (12th)',
  'Diploma / Vocational',
  'Undergraduate Degree (B.A / B.Sc / B.Com / B.Tech)',
  'Postgraduate Degree (Master’s / MBA / M.Sc)',
  'Doctorate / Professional (MD / PhD / CA / LLB)',
];

interface Props {
  formData: RegistrationFormData;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
}

export function Step2PersonalDetails({ formData, updateForm }: Props) {
  const { minAge, maxAge } = APP_CONFIG.eligibility;
  const age = calculateAgeFromDob(formData.dateOfBirth);
  const ageInvalid = age !== null && (age < minAge || age > maxAge);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Personal Profile</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Applicants must be aged {minAge} to {maxAge} years. Physical and background
          details assist with clinical donor profile records.
        </p>
      </div>

      {/* Date of Birth */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Date of Birth ({minAge}–{maxAge} yrs) *
          </label>
          {age !== null && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                ageInvalid
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Age: {age} years
            </span>
          )}
        </div>
        <input
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => updateForm({ dateOfBirth: e.target.value })}
          className={`min-h-[52px] w-full rounded-2xl border bg-white px-4 text-base text-slate-900 focus:outline-none ${
            ageInvalid
              ? 'border-rose-400 focus:border-rose-500'
              : 'border-slate-200 focus:border-sky-500'
          }`}
        />
        {ageInvalid && (
          <p className="mt-1.5 text-xs font-medium text-rose-700">
            Applicants must be between {minAge} and {maxAge} years old to register.
          </p>
        )}
      </div>

      {/* City & State */}
      <div className="grid grid-cols-1 gap-3.5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            City / Town *
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => updateForm({ city: e.target.value })}
            placeholder="e.g. Bengaluru"
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            State / Union Territory *
          </label>
          <select
            value={formData.state}
            onChange={(e) => updateForm({ state: e.target.value })}
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            <option value="">Select your State</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Height & Weight */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Height (cm) *
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={APP_CONFIG.eligibility.minHeightCm}
            max={APP_CONFIG.eligibility.maxHeightCm}
            value={formData.heightCm}
            onChange={(e) => updateForm({ heightCm: e.target.value })}
            placeholder="e.g. 175"
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Weight (kg) *
          </label>
          <input
            type="number"
            inputMode="decimal"
            min={APP_CONFIG.eligibility.minWeightKg}
            max={APP_CONFIG.eligibility.maxWeightKg}
            value={formData.weightKg}
            onChange={(e) => updateForm({ weightKg: e.target.value })}
            placeholder="e.g. 70"
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Blood Group Grid */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-700">
          Blood Group *
        </label>
        <div className="grid grid-cols-4 gap-2">
          {BLOOD_GROUPS.map((bg) => {
            const selected = formData.bloodGroup === bg;
            return (
              <button
                key={bg}
                type="button"
                onClick={() => updateForm({ bloodGroup: bg })}
                className={`min-h-[48px] rounded-2xl border text-sm font-bold transition-colors ${
                  selected
                    ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 active:bg-slate-50'
                }`}
              >
                {bg}
              </button>
            );
          })}
        </div>
      </div>

      {/* Education */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Highest Education *
        </label>
        <select
          value={formData.education}
          onChange={(e) => updateForm({ education: e.target.value })}
          className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
        >
          <option value="">Select Education</option>
          {EDUCATION_LEVELS.map((ed) => (
            <option key={ed} value={ed}>
              {ed}
            </option>
          ))}
        </select>
      </div>

      {/* Occupation */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Current Occupation / Profession *
        </label>
        <input
          type="text"
          value={formData.occupation}
          onChange={(e) => updateForm({ occupation: e.target.value })}
          placeholder="e.g. Software Engineer / Postgraduate Student"
          className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
