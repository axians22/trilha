import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api.ts';
import { FIELD, type Stage } from '../lib/trail.ts';
import { StageCard } from './StageCard.tsx';
import { Button } from './ui/Button.tsx';
import { Notice } from './ui/Notice.tsx';

function Submission({ stage, onSaved }: { stage: Stage; onSaved: () => Promise<void> }) {
  const [text, setText] = useState(stage.submission ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const id = `entrega-${stage.number}`;

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage('');
    try {
      await api('PUT', `/trail/${stage.number}/submission`, { text });
      setMessage('Entrega salva.');
      await onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void save(e)} className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        Sua entrega (texto ou link)
      </label>
      <textarea id={id} rows={3} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} className={FIELD} />
      {error && <Notice tone="warn">{error}</Notice>}
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={busy || !text.trim()}>
          {stage.submission ? 'Atualizar entrega' : 'Entregar'}
        </Button>
        <output className="text-sm text-[var(--ok-ink)]">{message}</output>
      </div>
    </form>
  );
}

/** The student's seven stages, all open. */
export function StudentTrail() {
  const [stages, setStages] = useState<Stage[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<{ stages: Stage[] }>('GET', '/trail').then(
        (res) => setStages(res.stages),
        (err: unknown) => setError(errorMessage(err)),
      ),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="m-0 text-xl">Sua trilha{stages ? `: ${stages.filter((s) => s.done).length} de ${stages.length} concluídas` : ''}</h2>
      {error && <Notice tone="warn">{error}</Notice>}
      {stages?.map((stage) => (
        <StageCard key={stage.number} stage={stage}>
          <Submission stage={stage} onSaved={load} />
        </StageCard>
      ))}
    </div>
  );
}
