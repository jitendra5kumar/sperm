import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  ClipboardList,
  FlaskConical,
  ShieldCheck,
  ArrowRight,
  HeartHandshake,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export function EligibilityPage() {
  const { minAge, maxAge } = APP_CONFIG.eligibility;

  return (
    <div className="space-y-5 px-4 pt-4 animate-screen">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Clinical Standards
        </span>
        <h1 className="mt-0.5 text-xl font-bold text-slate-900">
          Eligibility & Screening Process
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          To safeguard donor health and recipient wellbeing, all applicants undergo
          structured online pre-screening followed by confidential clinical testing.
        </p>
      </div>

      {/* Who Can Apply */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Basic Eligibility</h2>
            <p className="text-xs text-slate-500">Required to start online registration</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-700">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Age Between {minAge} and {maxAge} Years:</strong> Verified via
              valid government-issued photo identification.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Good Physical & Mental Health:</strong> Healthy BMI range with
              no uncontrolled chronic illness.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Clean Family Genetic History:</strong> Free from known severe
              hereditary or chromosomal conditions.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Valid Identity Proof:</strong> Aadhaar Card, Passport, Driving
              License, or PAN Card for confidential verification.
            </span>
          </li>
        </ul>
      </section>

      {/* Automatic Exclusions */}
      <section className="rounded-3xl border border-rose-100 bg-rose-50/40 p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Disqualifying Factors
            </h2>
            <p className="text-xs text-slate-500">
              Online registration automatically stops if applicable
            </p>
          </div>
        </div>

        <ul className="mt-3.5 space-y-2 text-xs text-slate-700">
          <li>• Known HIV, Hepatitis B/C, Syphilis, HTLV, or active STIs</li>
          <li>• Recreational or intravenous substance use</li>
          <li>• Heavy alcohol dependency or regular heavy tobacco smoking</li>
          <li>• Inherited chromosomal or single-gene disorders in immediate family</li>
        </ul>
      </section>

      {/* Clinical Process Timeline */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">
          End-to-End Clinical Process
        </h2>

        <div className="mt-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Online Dossier & Package Selection
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Complete the 6-step mobile registration form and submit manual UPI
                payment proof.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Verification & Private Scheduling (24–48h)
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Our team verifies your UTR payment and contacts you discreetly to book
                your initial clinic consultation.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                3. Semen Analysis, Blood & Genetic Workup
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Certified embryologists evaluate sample parameters, infectious markers,
                and genetic health in a private laboratory suite.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                4. Counselling & Scheduled Sample Visits
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Once cleared by our medical officer, complete your registered sample
                package visits at convenient times.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DisclaimerBanner />

      <Link
        href="/register"
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-md active:bg-sky-700"
      >
        <span>Start Registration</span>
        <ArrowRight className="h-5 w-5" />
      </Link>
    </div>
  );
}
