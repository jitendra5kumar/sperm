'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Stethoscope,
  Lock,
  CalendarClock,
  FileText,
  ChevronDown,
  CheckCircle2,
  UserCheck,
  QrCode,
  Microscope,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Register Online',
    desc: 'Fill in your basic, personal, and health screening details online in minutes.',
    icon: UserCheck,
  },
  {
    step: '02',
    title: 'Choose Donor Plan',
    desc: 'Select how many samples you wish to donate and see your total compensation upfront.',
    icon: FileText,
  },
  {
    step: '03',
    title: 'Pay Registration Charge',
    desc: 'Pay only the nominal one-time registration fee via UPI and submit your UTR & screenshot.',
    icon: QrCode,
  },
  {
    step: '04',
    title: 'Medical Screening',
    desc: 'Our clinical team verifies your payment within 24–48 hrs and schedules your private lab visit.',
    icon: Microscope,
  },
];

const BENEFITS = [
  {
    title: 'Comprehensive Health Evaluation',
    desc: 'Receive a thorough fertility, genetic, and general wellness screening conducted by certified specialists.',
    icon: Stethoscope,
  },
  {
    title: 'Strict Privacy & Discretion',
    desc: 'Encrypted private storage ensures your identity and medical records are never publicly accessible.',
    icon: Lock,
  },
  {
    title: 'Flexible Appointment Windows',
    desc: 'Convenient, private clinic visits coordinated respectfully around your work or study schedule.',
    icon: CalendarClock,
  },
  {
    title: 'Ethical & Legal Compliance',
    desc: 'Every step follows applicable Assisted Reproductive Technology (ART) regulations and informed consent.',
    icon: ShieldCheck,
  },
];

const FAQS = [
  {
    q: 'Who is eligible to register as a sperm donor?',
    a: `Healthy individuals aged ${APP_CONFIG.eligibility.minAge} to ${APP_CONFIG.eligibility.maxAge} years with no hereditary genetic disorders, chronic transmissible infections, or substance dependency may apply. Final eligibility is confirmed after in-person clinical screening.`,
  },
  {
    q: 'Is my personal identity kept confidential?',
    a: 'Yes. All personal details, government IDs, and photographs are stored in encrypted private storage accessible only to authorized medical verification staff. You also choose your anonymity preference during consent.',
  },
  {
    q: 'How much compensation do I receive & what is the registration fee?',
    a: 'You receive generous donor compensation per approved sample based on your selected plan (Starter, Standard, Premium, or Custom). Online, you only pay a one-time registration charge to open your confidential medical file and schedule lab screening.',
  },
  {
    q: 'How do I pay and how long does verification take?',
    a: 'No card or third-party gateway login is required. You pay directly via any UPI app (GPay, PhonePe, Paytm, BHIM) or QR code, enter your UTR number, and upload the screenshot. Verification takes 24–48 hours.',
  },
  {
    q: 'What happens after my payment is verified?',
    a: 'Once verified, our medical coordinator contacts you privately by phone/email to schedule your confidential counselling and laboratory screening appointment.',
  },
];

export function HomePage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="space-y-6 px-4 pt-4 animate-screen">
      {/* Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-700 via-sky-600 to-blue-700 p-6 text-white shadow-lg">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-sky-50 backdrop-blur-sm">
          <Lock className="h-3.5 w-3.5" /> Discreet • Respectful • Medically Guided
        </div>

        <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight">
          Help Build Families Through Confidential Donation
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-sky-100">
          Join {APP_CONFIG.brand.name}’s medically supervised donor registry. Designed
          with complete privacy, clear ethics, and respectful clinical care at every step.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href="/register"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-base font-bold text-sky-700 shadow-md active:scale-[0.99] transition-transform"
          >
            <span>Become a Donor</span>
            <ArrowRight className="h-5 w-5" />
          </Link>

          <Link
            href="/eligibility"
            className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border border-white/30 bg-white/10 px-4 text-sm font-semibold text-white active:bg-white/20"
          >
            Check Eligibility & Process
          </Link>
        </div>
      </section>

      {/* Quick Trust Strip */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-sky-100 bg-white p-3 text-center shadow-xs">
          <span className="block text-base font-bold text-sky-700">
            {APP_CONFIG.eligibility.minAge}–{APP_CONFIG.eligibility.maxAge} Yrs
          </span>
          <span className="mt-0.5 block text-[11px] text-slate-500">Eligible Age</span>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-3 text-center shadow-xs">
          <span className="block text-base font-bold text-sky-700">24–48h</span>
          <span className="mt-0.5 block text-[11px] text-slate-500">Verification</span>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-3 text-center shadow-xs">
          <span className="block text-base font-bold text-sky-700">Private</span>
          <span className="mt-0.5 block text-[11px] text-slate-500">Encrypted Records</span>
        </div>
      </section>

      {/* How It Works */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Simple 4-Step Journey
        </span>
        <h2 className="mt-1 text-lg font-bold text-slate-900">How It Works</h2>

        <div className="mt-4 space-y-4">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === HOW_IT_WORKS.length - 1;
            return (
              <div key={item.step} className="relative flex gap-3.5">
                {!isLast && (
                  <div className="absolute top-11 left-5 h-[calc(100%-20px)] w-0.5 bg-sky-100" />
                )}
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="pb-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                      STEP {item.step}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits */}
      <section className="space-y-3">
        <div className="px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Donor Care Standard
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            Benefits of Registering
          </h2>
        </div>

        <div className="space-y-2.5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{b.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {b.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy Assurance Card */}
      <section className="rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-50 to-white p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Our Privacy Assurance
            </h2>
            <p className="text-xs text-sky-800">Medical-grade confidentiality</p>
          </div>
        </div>

        <ul className="mt-3.5 space-y-2 text-xs text-slate-700">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              All personal details and payment proofs are stored privately and never exposed publicly.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              Write-only database isolation prevents any public user from reading donor records.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              Clear choice between Anonymous and Open-Identity registration preferences.
            </span>
          </li>
        </ul>
      </section>

      {/* FAQ Accordion */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Common Questions
        </span>
        <h2 className="mt-0.5 text-lg font-bold text-slate-900">
          Frequently Asked Questions
        </h2>

        <div className="mt-3 divide-y divide-slate-100">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-2 text-xs leading-relaxed text-slate-600">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mandatory Visible Disclaimer */}
      <DisclaimerBanner />

      {/* Bottom CTA */}
      <div className="pt-1">
        <Link
          href="/register"
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-md active:bg-sky-700"
        >
          <span>Become a Donor</span>
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}
