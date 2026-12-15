'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Calculator,
  Minus,
  Plus,
  Sparkles,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import {
  calculatePriceBreakdown,
  formatInr,
  type PackageTierConfig,
} from '../config/appConfig';
import { useRegistration } from '../context/RegistrationContext';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export function PackagesPage() {
  const router = useRouter();
  const { packages, formData, selectPackageForRegistration } = useRegistration();

  const [activeSlug, setActiveSlug] = useState<PackageTierConfig['slug']>(
    formData.packageSlug || 'standard'
  );

  const selectedPkg =
    packages.find((p) => p.slug === activeSlug) || packages[1] || packages[0];

  const [sampleQty, setSampleQty] = useState<number>(() => {
    const initialPkg =
      packages.find((p) => p.slug === (formData.packageSlug || 'standard')) ||
      packages[0];
    if (
      formData.sampleCount >= initialPkg.minSamples &&
      formData.sampleCount <= initialPkg.maxSamples
    ) {
      return formData.sampleCount;
    }
    return initialPkg.defaultSamples;
  });

  const handleSelectPackage = (pkg: PackageTierConfig) => {
    setActiveSlug(pkg.slug);
    if (sampleQty < pkg.minSamples || sampleQty > pkg.maxSamples) {
      setSampleQty(pkg.defaultSamples);
    }
  };

  const adjustSamples = (delta: number) => {
    setSampleQty((prev) =>
      Math.max(
        selectedPkg.minSamples,
        Math.min(selectedPkg.maxSamples, prev + delta)
      )
    );
  };

  const breakdown = calculatePriceBreakdown(selectedPkg, sampleQty);

  const handleProceed = () => {
    selectPackageForRegistration(selectedPkg.slug, breakdown.sampleCount);
    router.push('/register');
  };

  return (
    <div className="space-y-5 px-4 pt-4 animate-screen">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Donor Compensation Tiers
        </span>
        <h1 className="mt-0.5 text-xl font-bold text-slate-900">
          Donor Packages & Earnings
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Choose how many samples you wish to donate to see how much compensation{' '}
          <strong>you will receive</strong>. Online, you only pay the one-time
          registration fee.
        </p>
      </div>

      {/* Quick Tier Tabs */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-200/70 p-1">
        {packages.map((pkg) => {
          const active = pkg.slug === selectedPkg.slug;
          return (
            <button
              key={pkg.slug}
              type="button"
              onClick={() => handleSelectPackage(pkg)}
              className={`min-h-[44px] rounded-xl text-xs font-bold transition-all ${
                active
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 active:text-slate-900'
              }`}
            >
              {pkg.name}
            </button>
          );
        })}
      </div>

      {/* Swipeable Horizontal Cards */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar">
        {packages.map((pkg) => {
          const isSelected = pkg.slug === selectedPkg.slug;
          const cardCalc = calculatePriceBreakdown(
            pkg,
            isSelected ? breakdown.sampleCount : pkg.defaultSamples
          );

          return (
            <div
              key={pkg.slug}
              onClick={() => handleSelectPackage(pkg)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleSelectPackage(pkg);
              }}
              className={`w-[86%] shrink-0 snap-center rounded-3xl border p-5 transition-all ${
                isSelected
                  ? 'border-sky-500 bg-white ring-2 ring-sky-500/20 shadow-md'
                  : 'border-slate-200 bg-white/90 opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                  {pkg.isCustom
                    ? 'Flexible Quantity'
                    : `${pkg.minSamples}–${pkg.maxSamples} Samples`}
                </span>
                {pkg.isPopular && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    <Sparkles className="h-3 w-3" /> Popular
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-lg font-bold text-slate-900">
                {pkg.name} Donor Plan
              </h2>
              <p className="mt-1 text-xs text-slate-500">{pkg.tagline}</p>

              {/* Highlighted Donor Earnings Box */}
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                  You Will Receive ({cardCalc.sampleCount} Samples)
                </span>
                <div className="mt-0.5 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-emerald-700">
                    {formatInr(cardCalc.estimatedDonorPayout)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-800">
                    {formatInr(pkg.payoutPerSampleInr)} / sample
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <span>One-time Registration Charge</span>
                <span className="font-bold text-slate-900">
                  {formatInr(cardCalc.registrationFee)} + GST
                </span>
              </div>

              <ul className="mt-4 space-y-2">
                {pkg.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs text-slate-700"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Live Earnings & Registration Fee Calculator */}
      <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Live Donor Earnings Calculator
            </h2>
            <p className="text-xs text-slate-500">
              {selectedPkg.name} Plan ({selectedPkg.minSamples}–
              {selectedPkg.maxSamples} samples)
            </p>
          </div>
        </div>

        {/* Sample Count Controls */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
          <label
            htmlFor="sample-qty-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Number of Samples You Want to Donate
          </label>

          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => adjustSamples(-1)}
              disabled={breakdown.sampleCount <= selectedPkg.minSamples}
              aria-label="Decrease sample count"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 active:bg-slate-100"
            >
              <Minus className="h-5 w-5" />
            </button>

            <input
              id="sample-qty-input"
              type="number"
              inputMode="numeric"
              min={selectedPkg.minSamples}
              max={selectedPkg.maxSamples}
              value={sampleQty}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (Number.isNaN(val)) {
                  setSampleQty(selectedPkg.minSamples);
                } else {
                  setSampleQty(
                    Math.max(
                      selectedPkg.minSamples,
                      Math.min(selectedPkg.maxSamples, val)
                    )
                  );
                }
              }}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white text-center text-lg font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => adjustSamples(1)}
              disabled={breakdown.sampleCount >= selectedPkg.maxSamples}
              aria-label="Increase sample count"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 active:bg-slate-100"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          <input
            type="range"
            min={selectedPkg.minSamples}
            max={selectedPkg.maxSamples}
            value={breakdown.sampleCount}
            onChange={(e) => setSampleQty(Number(e.target.value))}
            aria-label="Sample quantity slider"
            className="mt-3 w-full accent-emerald-600"
          />
        </div>

        {/* 1. Donor Payout Highlight (Money User Gets) */}
        <div className="mt-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/90 p-4">
          <div className="flex items-center gap-2 text-emerald-800">
            <Wallet className="h-4 w-4 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wide">
              You Will Receive (Donor Compensation)
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-xs text-emerald-900">
              {formatInr(breakdown.payoutPerSample)} × {breakdown.sampleCount}{' '}
              samples
            </span>
            <span className="text-2xl font-extrabold text-emerald-700">
              {formatInr(breakdown.estimatedDonorPayout)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-800/90">
            Paid directly to you upon successful medical screening & sample
            donations.
          </p>
        </div>

        {/* 2. Payable Today: Registration Fee ONLY */}
        <div className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">
            Payable Today (Registration Charge Only)
          </span>
          <div className="flex justify-between text-xs text-slate-600">
            <span>One-Time Registration Charge</span>
            <span className="font-semibold text-slate-800">
              {formatInr(breakdown.registrationFee)}
            </span>
          </div>
          <div className="flex justify-between text-xs text-slate-600">
            <span>GST ({breakdown.gstRatePercent}%)</span>
            <span className="font-semibold text-slate-800">
              {formatInr(breakdown.gstAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2">
            <span className="text-xs font-bold text-slate-900">
              Total Registration Fee to Pay Now
            </span>
            <span className="text-base font-extrabold text-sky-700">
              {formatInr(breakdown.totalRegistrationPayable)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleProceed}
          className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-md active:bg-sky-700"
        >
          <span>
            Register & Earn {formatInr(breakdown.estimatedDonorPayout)}
          </span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </section>

      <DisclaimerBanner />
    </div>
  );
}
