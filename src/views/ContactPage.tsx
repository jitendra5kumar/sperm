'use client';

import React, { useState } from 'react';
import { Mail, Phone, Clock, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { isValidEmail } from '../lib/validation';
import { submitContactMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export function ContactPage() {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Eligibility Query');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        fullName,
        email,
        phone,
        subject,
        message,
      });
      setSubmitted(true);
      showToast('Your confidential message has been sent.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send message right now.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 px-4 pt-4 animate-screen">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Confidential Desk
        </span>
        <h1 className="mt-0.5 text-xl font-bold text-slate-900">Contact Support</h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Have a question about eligibility, payment verification, or privacy? Reach
          our donor care coordinator discreetly.
        </p>
      </div>

      {/* Direct Contact Channels */}
      <div className="grid grid-cols-1 gap-2.5 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs text-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-slate-500">Email Support</span>
            <span className="font-semibold text-slate-900">
              {APP_CONFIG.brand.supportEmail}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-slate-500">Helpline</span>
            <span className="font-semibold text-slate-900">
              {APP_CONFIG.brand.supportPhone}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-slate-500">Hours</span>
            <span className="font-semibold text-slate-900">
              {APP_CONFIG.brand.workingHours}
            </span>
          </div>
        </div>
      </div>

      {/* Contact Form */}
      {submitted ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Message Received</h2>
          <p className="text-xs leading-relaxed text-slate-600">
            Thank you for reaching out. Our coordinator will reply privately to{' '}
            <strong>{email}</strong> within 24 hours.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
            className="min-h-[48px] w-full rounded-2xl border border-emerald-300 bg-white px-4 text-sm font-semibold text-emerald-800"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email Address *
            </label>
            <input
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Topic
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="General Eligibility Query">
                General Eligibility Query
              </option>
              <option value="Payment & UTR Verification">
                Payment & UTR Verification
              </option>
              <option value="Privacy & Anonymity">Privacy & Anonymity</option>
              <option value="Package & Sample Count">Package & Sample Count</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Your Message *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can our medical support desk help you?"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 text-base font-bold text-white shadow-md disabled:opacity-60 active:bg-sky-700"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Send Confidential Message</span>
              </>
            )}
          </button>
        </form>
      )}

      <DisclaimerBanner />
    </div>
  );
}
