import { CRITERIA } from '../lib/trail.ts';

/** The mentor's grades as bars, 1 to 4. */
export function Rubric({ scores }: { scores: number[] }) {
  return (
    <div className="grid gap-2">
      {CRITERIA.map((name, i) => (
        <div key={name} className="grid grid-cols-[7.5em_minmax(0,1fr)_1.5em] items-center gap-2.5 text-sm">
          <span>{name}</span>
          <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[var(--stop)]">
            <span className="block h-full bg-[var(--accent)]" style={{ width: `${(scores[i] ?? 0) * 25}%` }} />
          </span>
          <strong className="text-right">{scores[i] || '-'}</strong>
        </div>
      ))}
    </div>
  );
}
