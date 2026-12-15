'use client';

import { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const COOKIE_CONSENT_KEY = 'donor_cookie_consent_v1';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const isRegisterRoute = pathname.startsWith('/register');

  useEffect(() => {
    const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!saved) {
      setVisible(true);
    }
  }, []);

  const accept = (mode: 'essential' | 'all') => {
    localStorage.setItem(
      COOKIE_CONSENT_KEY,
      JSON.stringify({ mode, acceptedAt: new Date().toISOString() })
    );
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 ${
        isRegisterRoute ? 'bottom-[148px]' : 'bottom-[72px]'
      }`}
    >
      <div className="rounded-2xl border border-slate-200 bg-white/98 p-4 shadow-2xl backdrop-blur-md animate-screen">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Privacy & Cookie Notice
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              We use strictly necessary session storage and cookies to protect your
              registration progress and keep your session secure. Read our{' '}
              <Link href="/privacy" className="font-semibold text-sky-700 underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => accept('essential')}
            className="min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 active:bg-slate-100"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => accept('all')}
            className="min-h-[48px] rounded-xl bg-sky-600 px-3 text-xs font-semibold text-white shadow-sm active:bg-sky-700"
          >
            Accept & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
