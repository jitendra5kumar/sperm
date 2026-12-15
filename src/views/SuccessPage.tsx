'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  Copy,
  Check,
  MailCheck,
  Home,
  Clock,
  Wallet,
} from 'lucide-react';
import { formatInr } from '../config/appConfig';
import { downloadAcknowledgementPdf } from '../lib/pdfSlip';
import { useRegistration } from '../context/RegistrationContext';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export function SuccessPage() {
  const { lastReceipt } = useRegistration();
  const { showToast } = useToast();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!lastReceipt) router.replace('/');
  }, [lastReceipt, router]);

  if (!lastReceipt) return null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(lastReceipt.registrationCode);
      setCopied(true);
      showToast('Registration ID copied!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy automatically.', 'info');
    }
  };

  const handleDownloadPdf = async () => {
    await downloadAcknowledgementPdf(lastReceipt);
    showToast('Acknowledgement PDF downloaded.', 'success');
  };

  return (
    <div className="space-y-5 px-4 pt-5 animate-screen">
      {/* Success Hero */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-6 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
          {lastReceipt.registrationStatus}
        </span>

        <h1 className="mt-2.5 text-xl font-bold text-slate-900">
          Registration Submitted
        </h1>

        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
          We will verify your payment and contact you within 24-48 hours.
        </p>

        {/* Registration ID Pill */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3">
          <div className="text-left">
            <span className="block text-[11px] text-slate-500">
              Registration ID
            </span>
            <span className="font-mono text-sm font-extrabold text-sky-900">
              {lastReceipt.registrationCode}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyId}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 text-xs font-bold text-sky-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Estimated Donor Payout Banner */}
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/80 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase text-emerald-800">
              Estimated Donor Payout
            </span>
            <span className="text-xs text-emerald-900">
              {lastReceipt.sampleCount} samples ×{' '}
              {formatInr(lastReceipt.payoutPerSample)}
            </span>
          </div>
        </div>
        <span className="text-xl font-extrabold text-emerald-700">
          {formatInr(lastReceipt.estimatedDonorPayout)}
        </span>
      </div>

      {/* Download PDF Slip Button */}
      <button
        type="button"
        onClick={handleDownloadPdf}
        className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-md active:bg-sky-700"
      >
        <Download className="h-5 w-5" />
        <span>Download Acknowledgement Slip (PDF)</span>
      </button>

      {/* Summary Details */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5 text-xs">
        <h2 className="text-sm font-bold text-slate-900 pb-1">
          Submission Summary
        </h2>

        <div className="flex justify-between text-slate-600">
          <span>Donor Name</span>
          <span className="font-semibold text-slate-900">
            {lastReceipt.donorName}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Selected Plan</span>
          <span className="font-semibold text-slate-900">
            {lastReceipt.packageName} ({lastReceipt.sampleCount} Samples)
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Registration Charge + GST</span>
          <span className="font-semibold text-slate-900">
            {formatInr(lastReceipt.registrationFee)} +{' '}
            {formatInr(lastReceipt.gstAmount)} GST
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Registration Fee Paid</span>
          <span className="font-bold text-sky-700">
            {formatInr(lastReceipt.totalAmount)}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>UTR / Transaction ID</span>
          <span className="font-mono font-bold text-slate-900">
            {lastReceipt.transactionId}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Payment Status</span>
          <span className="font-semibold text-amber-700">
            {lastReceipt.paymentStatus}
          </span>
        </div>
      </div>

      {/* Email & Next Steps Card */}
      <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4 space-y-2 text-xs text-slate-700">
        <div className="flex items-start gap-2.5">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <span>{lastReceipt.emailSentNote}</span>
        </div>
        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <span>
            Please keep your acknowledgement slip for reference when our medical
            coordinator contacts you.
          </span>
        </div>
      </div>

      <DisclaimerBanner />

      <Link
        href="/"
        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 active:bg-slate-50"
      >
        <Home className="h-4 w-4" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
}
