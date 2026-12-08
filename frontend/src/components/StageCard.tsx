import type { ReactNode } from 'react';
import { formatMeeting, PANEL, type Stage } from '../lib/trail.ts';
import { STOPS } from './TrailSteps.tsx';
import { Check } from './ui/icons.tsx';

/** A stage with its date, homework and state; `children` are the actions of whoever is looking. */
export function StageCard({ stage, children }: { stage: Stage; children?: ReactNode }) {
  const title = STOPS[stage.number]?.title ?? '';
  return (
    <section aria-label={title} className={`${PANEL} flex flex-col gap-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-lg">
          {stage.number === 0 ? 'RH' : stage.number}. {title}
        </h3>
        {stage.done && (
          <span className="flex items-center gap-1 text-sm font-semibold text-[var(--ok-ink)]">
            <Check size={16} />
            Concluída
          </span>
        )}
      </div>
      <p className="m-0 text-sm text-[var(--text-soft)]">
        {stage.number === 0 ? 'No seu ritmo' : stage.meetingAt ? formatMeeting(stage.meetingAt) : 'Data a combinar'}
        {stage.number > 0 && (stage.attended ? ' · Presença confirmada' : ' · Presença não marcada')}
        {stage.submission ? ' · Tarefa entregue' : ' · Tarefa não entregue'}
      </p>
      <p className="m-0 whitespace-pre-wrap break-words">{stage.task || 'A tarefa ainda não foi publicada.'}</p>
      {children}
    </section>
  );
}
