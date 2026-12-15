import { ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl border border-sky-100 bg-sky-50/70 text-slate-700 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'p-3.5 text-xs leading-relaxed'
      }`}
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
      <p className="font-medium text-slate-600">{APP_CONFIG.disclaimer}</p>
    </div>
  );
}
