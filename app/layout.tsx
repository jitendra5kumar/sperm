import type { Metadata } from 'next';
import '../src/index.css';
import { ToastProvider } from '../src/context/ToastContext';
import { RegistrationProvider } from '../src/context/RegistrationContext';
import { MobileShell } from '../src/components/MobileShell';

export const metadata: Metadata = {
  title: 'Genesis Donor Care',
  description: 'Confidential donor registration',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <RegistrationProvider>
            <MobileShell>{children}</MobileShell>
          </RegistrationProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
