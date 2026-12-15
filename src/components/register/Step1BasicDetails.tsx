import { Smartphone } from 'lucide-react';
import { isValidIndianPhone, normalizeIndianPhone } from '../../lib/validation';
import type { RegistrationFormData } from '../../types/donor';

interface Props {
  formData: RegistrationFormData;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
}

export function Step1BasicDetails({ formData, updateForm }: Props) {
  const digits = normalizeIndianPhone(formData.phone);
  const phoneReady = isValidIndianPhone(formData.phone);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Basic Contact Details</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Your contact details remain strictly private and are used only for
          verification and medical appointment coordination.
        </p>
      </div>

      {/* Full Name */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Full Name *
        </label>
        <input
          type="text"
          autoComplete="name"
          value={formData.fullName}
          onChange={(e) => updateForm({ fullName: e.target.value })}
          placeholder="e.g. Aarav Sharma"
          className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
        />
      </div>

      {/* Email */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Email Address (for confirmation & slip) *
        </label>
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          value={formData.email}
          onChange={(e) => updateForm({ email: e.target.value })}
          placeholder="you@example.com"
          className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
        />
      </div>

      {/* Mobile Number (Direct Entry — No OTP) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Smartphone className="h-4 w-4 text-sky-600" />
            <span>Mobile Number *</span>
          </label>
          {phoneReady && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              Valid 10-digit
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <div className="flex min-h-[52px] items-center rounded-2xl border border-slate-200 bg-slate-100 px-3.5 text-sm font-semibold text-slate-600">
            +91
          </div>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={digits}
            onChange={(e) =>
              updateForm({
                phone: e.target.value.replace(/\D/g, '').slice(0, 10),
              })
            }
            placeholder="10-digit mobile number"
            className="min-h-[52px] flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
