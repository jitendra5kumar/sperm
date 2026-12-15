import { Minus, Plus, Sparkles, Check, Wallet } from 'lucide-react';
import {
  calculatePriceBreakdown,
  formatInr,
  type PackageTierConfig,
} from '../../config/appConfig';
import type { RegistrationFormData } from '../../types/donor';

interface Props {
  packages: PackageTierConfig[];
  formData: RegistrationFormData;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
}

export function Step6PackageSelection({ packages, formData, updateForm }: Props) {
  const selectedPkg =
    packages.find((p) => p.slug === formData.packageSlug) ||
    packages[1] ||
    packages[0];

  const breakdown = calculatePriceBreakdown(selectedPkg, formData.sampleCount);

  const handleChooseTier = (pkg: PackageTierConfig) => {
    const nextSamples =
      formData.sampleCount >= pkg.minSamples &&
      formData.sampleCount <= pkg.maxSamples
        ? formData.sampleCount
        : pkg.defaultSamples;
    updateForm({
      packageSlug: pkg.slug,
      sampleCount: nextSamples,
    });
  };

  const adjustSamples = (delta: number) => {
    const next = Math.max(
      selectedPkg.minSamples,
      Math.min(selectedPkg.maxSamples, breakdown.sampleCount + delta)
    );
    updateForm({ sampleCount: next });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Select Donor Plan & Earnings
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Choose how many samples you want to donate to see your payout. You only
          pay the one-time registration charge today.
        </p>
      </div>

      {/* Stacked Selectable Package Cards */}
      <div className="space-y-2.5">
        {packages.map((pkg) => {
          const isSelected = pkg.slug === selectedPkg.slug;
          return (
            <button
              key={pkg.slug}
              type="button"
              onClick={() => handleChooseTier(pkg)}
              className={`w-full rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" />}
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {pkg.name}
                  </span>
                  {pkg.isPopular && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      <Sparkles className="h-2.5 w-2.5" /> Popular
                    </span>
                  )}
                </div>

                <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  Earn {formatInr(pkg.payoutPerSampleInr)}/sample
                </span>
              </div>

              <p className="mt-1.5 pl-7 text-xs text-slate-600">
                {pkg.isCustom
                  ? `Custom quantity (${pkg.minSamples}–${pkg.maxSamples} samples)`
                  : `${pkg.minSamples} to ${pkg.maxSamples} samples`}{' '}
                • Reg. Fee: {formatInr(pkg.registrationFeeInr)} + GST
              </p>
            </button>
          );
        })}
      </div>

      {/* Sample Count Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="step6-sample-count"
            className="text-xs font-bold text-slate-800"
          >
            Samples to Donate ({selectedPkg.minSamples}–{selectedPkg.maxSamples})
          </label>
          <span className="text-xs font-semibold text-sky-700">
            {selectedPkg.name} Plan
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => adjustSamples(-1)}
            disabled={breakdown.sampleCount <= selectedPkg.minSamples}
            aria-label="Decrease samples"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 active:bg-slate-100"
          >
            <Minus className="h-5 w-5" />
          </button>

          <input
            id="step6-sample-count"
            type="number"
            inputMode="numeric"
            min={selectedPkg.minSamples}
            max={selectedPkg.maxSamples}
            value={breakdown.sampleCount}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              if (!Number.isNaN(parsed)) {
                updateForm({
                  sampleCount: Math.max(
                    selectedPkg.minSamples,
                    Math.min(selectedPkg.maxSamples, parsed)
                  ),
                });
              }
            }}
            className="h-12 flex-1 rounded-xl border border-slate-200 bg-white text-center text-lg font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
          />

          <button
            type="button"
            onClick={() => adjustSamples(1)}
            disabled={breakdown.sampleCount >= selectedPkg.maxSamples}
            aria-label="Increase samples"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 active:bg-slate-100"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 1. Donor Earnings Card (What User Gets) */}
      <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/90 p-4 shadow-xs">
        <div className="flex items-center gap-2 text-emerald-800">
          <Wallet className="h-4 w-4 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wide">
            You Will Receive (Estimated Donor Payout)
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <span className="text-xs font-medium text-emerald-900">
            {formatInr(breakdown.payoutPerSample)} × {breakdown.sampleCount}{' '}
            approved samples
          </span>
          <span className="text-2xl font-extrabold text-emerald-700">
            {formatInr(breakdown.estimatedDonorPayout)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-emerald-800">
          This amount is paid to you by our clinic as you complete your approved
          sample donations.
        </p>
      </div>

      {/* 2. Payable Today: Registration Charge ONLY */}
      <div className="rounded-3xl border border-sky-200 bg-white p-4 shadow-xs space-y-2 text-xs">
        <h3 className="text-sm font-bold text-slate-900">
          Payable Today (Registration Fee Only)
        </h3>

        <div className="flex justify-between text-slate-600">
          <span>One-Time Registration Charge</span>
          <span className="font-semibold text-slate-800">
            {formatInr(breakdown.registrationFee)}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>GST ({breakdown.gstRatePercent}%)</span>
          <span className="font-semibold text-slate-800">
            {formatInr(breakdown.gstAmount)}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between rounded-2xl bg-sky-50 px-3.5 py-3 border border-sky-100">
          <span className="text-sm font-bold text-slate-900">
            Total Registration Fee to Pay
          </span>
          <span className="text-lg font-extrabold text-sky-700">
            {formatInr(breakdown.totalRegistrationPayable)}
          </span>
        </div>
      </div>
    </div>
  );
}
