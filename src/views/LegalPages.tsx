import Link from 'next/link';
import { Shield, Lock, Scale, Building2, ArrowLeft } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export function AboutPage() {
  return (
    <div className="space-y-4 px-4 pt-4 animate-screen">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
          <Building2 className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          About {APP_CONFIG.brand.name}
        </h1>
        <p className="text-xs leading-relaxed text-slate-600">
          {APP_CONFIG.brand.name} is a dedicated, privacy-first reproductive donor
          registration platform connecting healthy, responsible applicants with
          accredited fertility and cryo-preservation laboratories.
        </p>
        <p className="text-xs leading-relaxed text-slate-600">
          Our mission is to uphold the highest clinical, ethical, and legal standards
          in donor screening while treating every prospective donor with dignity,
          transparency, and strict confidentiality.
        </p>

        <div className="rounded-2xl bg-sky-50/70 p-4 space-y-2 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Our Core Commitments</p>
          <p>• Evidence-based fertility and genetic screening protocols</p>
          <p>• Encrypted document storage with zero public exposure</p>
          <p>• Respectful, non-judgmental counselling at every stage</p>
          <p>• Full adherence to applicable reproductive healthcare laws</p>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="space-y-4 px-4 pt-4 animate-screen">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Privacy Policy</h1>
            <p className="text-xs text-slate-500">Strict Medical Confidentiality</p>
          </div>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-slate-600">
          <div>
            <h2 className="font-bold text-slate-900">1. Information We Collect</h2>
            <p className="mt-1">
              We collect contact information, demographic details, self-reported
              medical & genetic history, government identity documents, donor
              photographs, and manual UPI payment verification proofs strictly for
              donor registration and medical screening.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              2. Private Storage & Strict Access Control
            </h2>
            <p className="mt-1">
              Uploaded ID cards, photographs, and payment screenshots are stored in
              private, non-public server directories. Strict write-only database
              access rules ensure no public visitor or applicant can view another
              applicant’s records.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">3. Anonymity Preferences</h2>
            <p className="mt-1">
              Your chosen preference (Anonymous or Open-Identity) is recorded with your
              signed informed consent and honoured in accordance with applicable
              Assisted Reproductive Technology laws.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              4. Data Access & Inquiries
            </h2>
            <p className="mt-1">
              Only authorized clinical verification staff can review your dossier. To
              request corrections or privacy assistance, contact{' '}
              <span className="font-semibold text-sky-700">
                {APP_CONFIG.brand.supportEmail}
              </span>
              .
            </p>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="space-y-4 px-4 pt-4 animate-screen">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Terms & Conditions
            </h1>
            <p className="text-xs text-slate-500">
              Donor Registration & Verification Rules
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-slate-600">
          <div>
            <h2 className="font-bold text-slate-900">
              1. Truthful Disclosure
            </h2>
            <p className="mt-1">
              Applicants must provide accurate personal, age, identity, and medical
              questionnaire details. Misrepresentation of health history or identity
              results in immediate disqualification.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              2. Eligibility & Medical Screening
            </h2>
            <p className="mt-1">
              Online registration and fee payment initiate your dossier and clinical
              screening slot; final acceptance as an active donor is strictly subject
              to physical examination, laboratory screening, and applicable laws.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              3. Payment Verification
            </h2>
            <p className="mt-1">
              Payments are accepted via direct UPI and manually
              verified against official statements within 24–48 hours. Duplicate,
              altered, or invalid UTR submissions will be marked Payment Rejected.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              4. Legal Compliance
            </h2>
            <p className="mt-1">
              All donations and cryo-storage procedures operate strictly under
              applicable national reproductive health guidelines.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
          <Shield className="h-4 w-4 shrink-0 text-sky-600" />
          <span>Questions? Contact {APP_CONFIG.brand.supportEmail}</span>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
}
