import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api.ts';
import { HOMEWORK, QUIZ } from '../lib/stage-content.ts';
import { CRITERIA, FIELD, PANEL, shortDate, type Stage } from '../lib/trail.ts';
import { stop, stopLabel } from './TrailSteps.tsx';
import { Button } from './ui/Button.tsx';
import { Notice } from './ui/Notice.tsx';

const TEMPLATE = 'O que foi bem:\n- \n\nUma coisa a mudar:\n- \n\nExercício até o próximo encontro:\n- ';

/** The submission as text; a lone https address becomes a link. */
function Delivered({ text }: { text: string }) {
  return /^https:\/\/\S+$/.test(text) ? (
    <a href={text} target="_blank" rel="noopener noreferrer" className="break-all text-[var(--accent-ink)]">
      {text}
    </a>
  ) : (
    <span className="whitespace-pre-wrap break-words">{text}</span>
  );
}

function Review({ id, stage, onChanged }: { id: string; stage: Stage; onChanged: () => Promise<void> }) {
  const [scores, setScores] = useState(() => CRITERIA.map((_, i) => stage.scores[i] ?? 0));
  const [feedback, setFeedback] = useState(stage.feedback || TEMPLATE);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const base = `/students/${encodeURIComponent(id)}/stages/${stage.number}`;
  const mock = stage.number === 1 || stage.number === 5;

  async function send(action: () => Promise<unknown>, ok: string) {
    setError(null);
    setMessage('');
    try {
      await action();
      setMessage(ok);
      await onChanged();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      {stage.number > 0 && (
      <label className="flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={stage.attended} onChange={(e) => void send(() => api('PUT', `${base}/attendance`, { attended: e.target.checked }), 'Presença atualizada.')} />
        Presente no encontro
      </label>
      )}
      <p className="m-0 text-[15px]">
        <strong>Tarefa: </strong>
        {stage.delivered ? stage.submission ? <Delivered text={stage.submission} /> : 'entregue, sem link' : 'ainda não entregue'}
      </p>
      {mock && (
        <div className="border-t border-[var(--line)] pt-3">
          <h3 className="m-0 mb-2 text-[17px]">Nota na régua (1 a 4)</h3>
          {CRITERIA.map((name, i) => (
            <div key={name} className="mb-1.5 grid grid-cols-[7.5em_repeat(4,minmax(0,1fr))] items-center gap-1.5 text-sm">
              <span>{name}</span>
              {[1, 2, 3, 4].map((v) => (
                <Button key={v} size="sm" variant={scores[i] === v ? 'primary' : 'secondary'} aria-label={`${name} ${v}`} aria-pressed={scores[i] === v} onClick={() => setScores(scores.map((s, j) => (j === i ? v : s)))}>
                  {v}
                </Button>
              ))}
            </div>
          ))}
        </div>
      )}
      <label className="flex flex-col gap-1.5 border-t border-[var(--line)] pt-3 font-semibold">
        Feedback para o aluno
        <textarea rows={8} maxLength={5000} value={feedback} onChange={(e) => setFeedback(e.target.value)} className={`${FIELD} text-[15px] font-normal`} />
      </label>
      {error && <Notice tone="warn">{error}</Notice>}
      <Button variant="primary" onClick={() => void send(() => api('PUT', `${base}/review`, { scores: mock ? scores : [], feedback }), 'Enviado ao aluno.')}>
        Salvar e enviar ao aluno
      </Button>
      <output className="text-sm text-[var(--ok-ink)]">{message}</output>
    </div>
  );
}

/** Beside the class table: one student, one stage at a time. */
export function StudentPanel({ id, current, onChanged }: { id: string; current: number; onChanged: () => void }) {
  const [student, setStudent] = useState<{ name: string | null; email: string; stages: Stage[] } | null>(null);
  const [number, setNumber] = useState(current);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<{ name: string | null; email: string; stages: Stage[] }>('GET', `/students/${encodeURIComponent(id)}`).then(setStudent, (err: unknown) => setError(errorMessage(err))),
    [id],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const stage = student?.stages.find((s) => s.number === number);
  return (
    <section aria-label="Aluno selecionado" className={`${PANEL} min-w-0`}>
      {error && <Notice tone="warn">{error}</Notice>}
      {student && stage && (
        <>
          <h2 className="m-0 break-words text-2xl">{student.name || student.email}</h2>
          <select aria-label="Etapa" value={number} onChange={(e) => setNumber(Number(e.target.value))} className={`${FIELD} mt-2`}>
            {student.stages.map((s) => (
              <option key={s.number} value={s.number}>
                {stopLabel(s.number)}. {stop(s.number)?.title}
                {s.done ? ' (concluída)' : ''}
              </option>
            ))}
          </select>
          {number === 0 ? (
            <ul className="mb-0 mt-4 list-none p-0 text-[15px]">
              <li>
                Quiz: {QUIZ.filter((q, i) => stage.quiz[i] === q.answer).length} de {QUIZ.length} certas
              </li>
              {HOMEWORK[0].map((item, i) => (
                <li key={item} className={stage.delivered || stage.checks.includes(i) ? 'text-[var(--ok-ink)]' : 'text-[var(--text-soft)]'}>
                  {stage.delivered || stage.checks.includes(i) ? 'Feito: ' : 'Falta: '}
                  {item}
                </li>
              ))}
              <li className="font-semibold">{stage.done ? 'Etapa concluída' : 'Etapa em aberto'}</li>
            </ul>
          ) : (
            <>
              <p className="m-0 mt-2 text-[var(--text-soft)]">{number < 0 ? 'No ritmo do aluno' : stage.meetingAt ? shortDate(stage.meetingAt) : 'Data a combinar'}</p>
              <Review
                key={number}
                id={id}
                stage={stage}
                onChanged={async () => {
                  await load();
                  onChanged();
                }}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
