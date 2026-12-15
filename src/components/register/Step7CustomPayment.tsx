import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import {
  Copy,
  Check,
  Smartphone,
  Camera,
  ImagePlus,
  Trash2,
  CheckCircle2,
  QrCode,
  Wallet,
} from 'lucide-react';
import {
  APP_CONFIG,
  buildUpiDeepLink,
  calculatePriceBreakdown,
  formatInr,
  type PackageTierConfig,
} from '../../config/appConfig';
import { validateDocumentFile } from '../../lib/validation';
import { useToast } from '../../context/ToastContext';
import type { RegistrationFormData } from '../../types/donor';

interface Props {
  selectedPkg: PackageTierConfig;
  formData: RegistrationFormData;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
}

export function Step7CustomPayment({
  selectedPkg,
  formData,
  updateForm,
}: Props) {
  const { showToast } = useToast();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrMode, setQrMode] = useState<'dynamic' | 'static'>('dynamic');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);

  const cameraRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);

  const breakdown = calculatePriceBreakdown(selectedPkg, formData.sampleCount);
  const upiDeepLink = buildUpiDeepLink(
    breakdown.totalRegistrationPayable,
    formData.registrationCode
  );

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(upiDeepLink, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (mounted) setQrDataUrl(url);
      })
      .catch(() => {
        if (mounted) setQrDataUrl('');
      });
    return () => {
      mounted = false;
    };
  }, [upiDeepLink]);

  useEffect(() => {
    if (!formData.paymentScreenshotFile) {
      setScreenshotPreview(null);
      return;
    }
    const url = URL.createObjectURL(formData.paymentScreenshotFile);
    setScreenshotPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [formData.paymentScreenshotFile]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      showToast(`${label} copied to clipboard.`, 'success');
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === label ? null : prev));
      }, 2000);
    } catch {
      showToast('Unable to copy automatically. Please select and copy.', 'info');
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    const err = validateDocumentFile(file, false, 'Payment Screenshot');
    if (err) {
      showToast(err, 'error');
      e.target.value = '';
      return;
    }
    updateForm({ paymentScreenshotFile: file });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Pay Registration Fee via UPI
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Pay only the one-time registration charge via UPI app or QR code, then
          enter your UTR / Transaction ID and upload the payment screenshot.
        </p>
      </div>

      {/* 1. Payment & Donor Earnings Summary Card */}
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-50/90 to-white p-4 shadow-xs space-y-2.5 text-xs">
        <div className="flex items-center justify-between border-b border-sky-100 pb-2.5">
          <span className="text-slate-500 font-medium">Registration ID</span>
          <span className="rounded-lg bg-sky-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-900">
            {formData.registrationCode}
          </span>
        </div>

        <div className="flex justify-between text-slate-700">
          <span>Selected Plan</span>
          <span className="font-bold text-slate-900">
            {selectedPkg.name} ({breakdown.sampleCount} Samples)
          </span>
        </div>

        {/* Donor Payout Highlight */}
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-emerald-900">
            <Wallet className="h-4 w-4 text-emerald-700 shrink-0" />
            <span className="font-bold">You Will Receive (Payout)</span>
          </div>
          <span className="text-base font-extrabold text-emerald-700">
            {formatInr(breakdown.estimatedDonorPayout)}
          </span>
        </div>

        <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between text-slate-700">
          <span>One-Time Registration Charge</span>
          <span className="font-semibold">
            {formatInr(breakdown.registrationFee)}
          </span>
        </div>

        <div className="flex justify-between text-slate-700">
          <span>GST ({breakdown.gstRatePercent}%)</span>
          <span className="font-semibold">{formatInr(breakdown.gstAmount)}</span>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-sky-600 px-4 py-3 text-white shadow-xs">
          <span className="text-sm font-bold">Registration Fee Payable Now</span>
          <span className="text-xl font-extrabold">
            {formatInr(breakdown.totalRegistrationPayable)}
          </span>
        </div>
      </div>

      {/* 2. UPI App Deep Link + Dynamic QR + UPI ID Copy */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-sky-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Pay Instantly via UPI
          </h3>
        </div>

        {/* Pay with UPI App Deep Link Button */}
        <a
          href={upiDeepLink}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 text-base font-bold text-white shadow-md active:bg-sky-700"
        >
          <Smartphone className="h-5 w-5" />
          <span>
            Pay {formatInr(breakdown.totalRegistrationPayable)} with UPI App
          </span>
        </a>
        <p className="text-center text-[11px] text-slate-500 -mt-2">
          Works with GPay, PhonePe, Paytm, BHIM & all UPI apps
        </p>

        {/* UPI QR Code (Dynamic Auto-Amount QR from in3win@axl + Uploaded PhonePe QR) */}
        <div className="flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <div className="mb-3 grid w-full grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setQrMode('dynamic')}
              className={`min-h-[36px] rounded-lg px-2 text-[11px] font-bold transition-all ${
                qrMode === 'dynamic'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Auto-Amount QR
            </button>
            <button
              type="button"
              onClick={() => setQrMode('static')}
              className={`min-h-[36px] rounded-lg px-2 text-[11px] font-bold transition-all ${
                qrMode === 'static'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              PhonePe QR
            </button>
          </div>

          {qrMode === 'dynamic' ? (
            qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`UPI QR Code for ${formatInr(breakdown.totalRegistrationPayable)}`}
                className="h-48 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
              />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-white text-xs text-slate-400">
                Generating QR...
              </div>
            )
          ) : (
            <Image
              src="/qr.jpeg"
              alt={`PhonePe QR Code for ${APP_CONFIG.payment.upiId}`}
              width={192}
              height={192}
              className="h-48 w-48 rounded-2xl border border-slate-200 bg-white object-contain p-2 shadow-xs"
            />
          )}

          <span className="mt-2.5 text-xs font-semibold text-slate-700">
            {qrMode === 'dynamic'
              ? `Scan QR to pay exact fee: ${formatInr(breakdown.totalRegistrationPayable)}`
              : `Scan PhonePe QR & enter ${formatInr(breakdown.totalRegistrationPayable)}`}
          </span>
          <span className="text-[11px] text-slate-500">
            UPI ID: {APP_CONFIG.payment.upiId}
          </span>
        </div>

        {/* UPI ID with Copy */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="block text-[11px] text-slate-500">UPI ID</span>
            <span className="block truncate font-mono text-sm font-bold text-slate-900">
              {APP_CONFIG.payment.upiId}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(APP_CONFIG.payment.upiId, 'UPI ID')}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 text-xs font-bold text-sky-700 active:bg-sky-50"
          >
            {copiedField === 'UPI ID' ? (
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

      {/* 3. Enter UTR / Transaction ID & Upload Payment Screenshot */}
      <div className="rounded-3xl border-2 border-sky-200 bg-white p-4 shadow-sm space-y-4">
        <div>
          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-800">
            Required After Paying
          </span>
          <h3 className="mt-1.5 text-sm font-bold text-slate-900">
            Submit Registration Fee Payment Proof
          </h3>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800">
            1. UPI Transaction ID / 12-Digit UTR Number *
          </label>
          <input
            type="text"
            value={formData.transactionId}
            onChange={(e) =>
              updateForm({
                transactionId: e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(),
              })
            }
            placeholder="e.g. 433618902345"
            className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-slate-50/50 px-4 font-mono text-base font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Each transaction ID can only be submitted once.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800">
            2. Upload Payment Screenshot *
          </label>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleScreenshotChange}
            className="hidden"
          />
          <input
            ref={galleryRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleScreenshotChange}
            className="hidden"
          />

          {formData.paymentScreenshotFile ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
              {screenshotPreview && (
                <img
                  src={screenshotPreview}
                  alt="Payment screenshot preview"
                  className="h-14 w-14 rounded-xl object-cover border border-emerald-200"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {formData.paymentScreenshotFile.name}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {(formData.paymentScreenshotFile.size / 1024).toFixed(0)} KB • Attached
                </span>
              </div>
              <button
                type="button"
                onClick={() => updateForm({ paymentScreenshotFile: null })}
                aria-label="Remove screenshot"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-100 bg-white text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => galleryRef.current?.click()}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-800 active:bg-sky-100"
              >
                <ImagePlus className="h-4 w-4 shrink-0" />
                <span>Upload Screenshot</span>
              </button>

              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 active:bg-slate-100"
              >
                <Camera className="h-4 w-4 shrink-0" />
                <span>Use Camera</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
