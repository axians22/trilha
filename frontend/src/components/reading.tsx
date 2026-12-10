import type { ReactNode } from 'react';

/**
 * The building blocks of the study texts, as roadpath's notebook boxes: each Section is a box with a tinted header,
 * and each tone is a colour of the notebook.
 */
export type Tone = 'pink' | 'sky' | 'emerald' | 'amber' | 'violet';

const TONES: Record<Tone, { box: string; head: string }> = {
  pink: { box: 'border-pink-200 bg-pink-50/70', head: 'bg-pink-100 text-pink-900' },
  sky: { box: 'border-sky-200 bg-sky-50/70', head: 'bg-sky-100 text-sky-900' },
  emerald: { box: 'border-emerald-200 bg-emerald-50/70', head: 'bg-emerald-100 text-emerald-900' },
  amber: { box: 'border-amber-200 bg-amber-50/70', head: 'bg-amber-100 text-amber-900' },
  violet: { box: 'border-violet-200 bg-violet-50/70', head: 'bg-violet-100 text-violet-900' },
};

export function Section({ title, tone = 'sky', children }: { title: string; tone?: Tone; children: ReactNode }) {
  return (
    <section className={`mt-4 overflow-hidden rounded-xl border ${TONES[tone].box}`}>
      <h3 className={`px-3 py-1.5 text-sm font-semibold ${TONES[tone].head}`}>{title}</h3>
      <div className="flex flex-col gap-2 p-3 text-sm leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

/** A note inside a box: a white card that stands out from the tinted background. */
export const Trap = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="rounded-lg border border-black/5 bg-white/80 px-3 py-2">
    <strong className="block font-semibold text-slate-900">{title}</strong>
    {children}
  </div>
);

export const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-5 marker:text-slate-400">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);
