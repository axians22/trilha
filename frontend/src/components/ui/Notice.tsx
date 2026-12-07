import type { ReactNode } from 'react';
import { Alert, Info } from './icons.tsx';

/**
 * A message in a box with an icon. `warn` is a failure (role="alert", read at once); `info` is a quiet note
 * (role="status").
 */
export function Notice({ tone = 'info', children, className = '' }: { tone?: 'warn' | 'info'; children: ReactNode; className?: string }) {
  const warn = tone === 'warn';
  const look = warn
    ? 'border-[color-mix(in_srgb,var(--warn-ink)_40%,transparent)] bg-[var(--warn-bg)] text-[var(--warn-ink)]'
    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--text)]';
  return (
    <div role={warn ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm leading-relaxed ${look} ${className}`}>
      {warn ? <Alert size={18} className="mt-0.5" /> : <Info size={18} className="mt-0.5 text-[var(--text-soft)]" />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
