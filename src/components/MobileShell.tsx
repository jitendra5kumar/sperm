'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  ClipboardCheck,
  MessageSquareHeart,
  Menu,
  X,
  Shield,
  FileCheck2,
  Info,
  Lock,
  Scale,
  ChevronRight,
  HeartPulse,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { CookieBanner } from './CookieBanner';

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  const isRegisterRoute = pathname.startsWith('/register');

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/packages', label: 'Packages', icon: Package },
    { to: '/register', label: 'Register', icon: ClipboardCheck },
    { to: '/contact', label: 'Contact', icon: MessageSquareHeart },
  ];

  const moreLinks = [
    {
      to: '/eligibility',
      label: 'Eligibility & Process',
      desc: 'Age limits, health requirements & lab workflow',
      icon: FileCheck2,
    },
    {
      to: '/about',
      label: 'About Us',
      desc: 'Our clinical standards, ethics & donor care',
      icon: Info,
    },
    {
      to: '/privacy',
      label: 'Privacy Policy',
      desc: 'How your identity & documents stay encrypted',
      icon: Lock,
    },
    {
      to: '/terms',
      label: 'Terms & Conditions',
      desc: 'Registration rules, verification & legal framework',
      icon: Scale,
    },
    {
      to: '/contact',
      label: 'Contact Support',
      desc: 'Discreet assistance from our medical desk',
      icon: MessageSquareHeart,
    },
  ];

  return (
    <div className="min-h-dvh w-full bg-slate-200/70 flex justify-center">
      {/* Centered Phone-Width Container (360-430px target, max-w-[430px] on tablet/desktop) */}
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-slate-50 shadow-[0_0_40px_rgba(15,23,42,0.08)]">
        {/* Sticky Top App Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sky-100/80 bg-white/95 px-4 backdrop-blur-md">
          <Link href="/" className="flex items-center gap-2.5 min-h-[48px]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-[15px] font-bold tracking-tight text-slate-900">
                {APP_CONFIG.brand.name}
              </span>
              <span className="flex items-center gap-1 text-[11px] font-medium text-sky-700">
                <Shield className="h-3 w-3" /> 100% Confidential
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Open More Menu"
            className="flex min-h-[48px] min-w-[48px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-slate-700 active:bg-slate-100"
          >

            <Menu className="h-5 w-5 text-slate-700" />
          </button>
        </header>

        {/* Main Screen Viewport */}
        <main
          className={`flex-1 ${isRegisterRoute ? 'pb-44' : 'pb-24'
            }`}
        >
          {children}

          {/* Compact Footer inside non-registration pages */}
          {!isRegisterRoute && (
            <footer className="mt-6 border-t border-slate-200/80 bg-white px-4 py-6 text-xs text-slate-500">
              <div className="flex flex-wrap gap-x-4 gap-y-2.5 font-medium text-slate-600">
                <Link href="/eligibility" className="py-1 hover:text-sky-700">
                  Eligibility & Process
                </Link>
                <Link href="/about" className="py-1 hover:text-sky-700">
                  About
                </Link>
                <Link href="/privacy" className="py-1 hover:text-sky-700">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="py-1 hover:text-sky-700">
                  Terms & Conditions
                </Link>
                <Link href="/contact" className="py-1 hover:text-sky-700">
                  Contact
                </Link>
              </div>
              <p className="mt-3 leading-relaxed text-slate-500">
                {APP_CONFIG.disclaimer}
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                © {new Date().getFullYear()} {APP_CONFIG.brand.name}. All rights reserved.
              </p>
            </footer>
          )}
        </main>

        {/* Cookie Consent Banner */}
        <CookieBanner />

        {/* Slide-up "More" Menu Sheet */}
        {moreOpen && (
          <div className="fixed inset-0 z-50 flex justify-center bg-slate-900/45 backdrop-blur-[2px]">
            <div className="relative flex h-full w-full max-w-[430px] flex-col justify-end">
              <button
                type="button"
                aria-label="Close menu backdrop"
                onClick={() => setMoreOpen(false)}
                className="flex-1 w-full cursor-default"
              />
              <div className="rounded-t-3xl bg-white px-4 pt-4 pb-8 shadow-2xl animate-screen">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Information & Legal
                    </h2>
                    <p className="text-xs text-slate-500">
                      Guidelines, privacy standards & support
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(false)}
                    aria-label="Close More Menu"
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:bg-slate-200"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {moreLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to + item.label}
                        href={item.to}
                        className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 active:bg-sky-50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100/80 text-sky-700">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <span className="block text-sm font-semibold text-slate-900">
                            {item.label}
                          </span>
                          <span className="block text-xs text-slate-500">
                            {item.desc}
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fixed 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Primary Bottom Navigation"
          className="fixed bottom-0 left-1/2 z-30 grid h-16 w-full max-w-[430px] -translate-x-1/2 grid-cols-4 border-t border-slate-200 bg-white/98 px-1 backdrop-blur-md"
        >
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.to === '/'
                ? pathname === '/'
                : pathname.startsWith(tab.to);

            return (
              <Link
                key={tab.to}
                href={tab.to}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${isActive
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-500 font-medium active:text-slate-800'
                  }`}
              >
                <div
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-sky-100 text-sky-700' : ''
                    }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </div>
                <span className="text-[11px]">{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
