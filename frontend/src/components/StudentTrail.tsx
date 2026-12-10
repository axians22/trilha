import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../lib/api.ts';
import { BRING, HOMEWORK, QUIZ } from '../lib/stage-content.ts';
import { addToCalendar, dayOfMonth, FIELD, hour, isToday, PANEL, shortDate, type Stage, weekdayMonth } from '../lib/trail.ts';
import { Rubric } from './Rubric.tsx';
import { HrReading, ProfileReading, StarReading } from './StageReading.tsx';
import { stop } from './TrailSteps.tsx';
import { Button } from './ui/Button.tsx';
import { buttonClass } from './ui/button-styles.ts';
import { StageBadge } from './StageIcons.tsx';
import { Check } from './ui/icons.tsx';
import { Notice } from './ui/Notice.tsx';

const title = (n: number) => stop(n)?.title ?? '';
/** The trail on the left, step by step like "Como funciona" on the home page: a dot, the name and one line under it. */
const step = (here: boolean) =>
  `relative grid w-full cursor-pointer grid-cols-[44px_minmax(0,1fr)] items-center gap-3.5 rounded-lg border-0 px-2 py-1.5 text-left text-[var(--text)] ${here ? 'bg-[var(--panel)] ring-1 ring-[var(--accent)]' : 'bg-transparent hover:bg-[var(--panel)]'}`;
/** The "Início" stop is not a stage: it only opens the guides. */
const GUIDES = -2;
const SECTION = 'mt-4 border-t border-[var(--line)] pt-4';
const OK = 'm-0 flex items-center gap-1.5 font-semibold text-[var(--ok-ink)]';
const HERO_BUTTON = 'min-h-11 cursor-pointer rounded-lg border border-indigo-200 bg-white px-4 text-[15px] font-semibold text-indigo-700 hover:bg-indigo-50';

/** The inverted band on top: what comes next. */
function Hero({ stages, onOpen }: { stages: Stage[]; onOpen: (n: number) => void }) {
  const next = stages.find((s) => !s.done);
  const first = stages.find((s) => s.number === 1);
  const selfPaced = next !== undefined && next.number <= 0;
  const shown = selfPaced ? first : next;
  const when = shown?.meetingAt ?? null;
  return (
    <section aria-label="Próximo passo" className="grid items-center gap-5 rounded-xl border border-indigo-100 bg-indigo-50 p-5 text-slate-900 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-8 sm:p-8">
      <div className="text-center font-display leading-none text-indigo-700 sm:border-r sm:border-indigo-200 sm:pr-8">
        <small className="mb-1.5 block text-sm font-semibold">{!next ? 'Concluída' : selfPaced ? 'Antes de' : when && isToday(when) ? 'Hoje' : `Encontro ${next.number}`}</small>
        <strong className="block text-[56px] font-medium">{when ? dayOfMonth(when) : '--'}</strong>
        <span className="text-[15px]">{when ? weekdayMonth(when) : 'a combinar'}</span>
      </div>
      <div className="min-w-0">
        <p className="m-0 text-slate-600">{!next ? 'Todas as etapas estão feitas' : selfPaced ? `${next.number === 0 ? 'Etapa de RH' : 'Primeiro passo'} · no seu ritmo` : `Encontro ${next.number} de 6 · ${when ? `${shortDate(when)}, ${hour(when)}` : 'data a combinar'}`}</p>
        <h2 className="m-0 my-1 text-[clamp(22px,3vw,30px)]">{next ? title(next.number) : 'Mentoria concluída'}</h2>
        <p className="m-0 text-slate-600">
          {!next
            ? 'Siga o seu plano de 30 dias e as candidaturas. Boa sorte nas entrevistas.'
            : selfPaced
              ? `Conclua antes do encontro 1${first?.meetingAt ? `, ao vivo em ${shortDate(first.meetingAt)}, ${hour(first.meetingAt)}` : ''}.`
              : 'Ao vivo com seu mentor, 1 hora por chamada de vídeo.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 sm:flex-col">
        {next && selfPaced && (
          <Button variant="primary" onClick={() => onOpen(next.number)}>
            Continuar a etapa
          </Button>
        )}
        {next && !selfPaced && next.callUrl && (
          <a href={next.callUrl} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: 'primary' }, 'no-underline')}>
            Entrar na chamada
          </a>
        )}
        {shown && when && (
          <button type="button" className={HERO_BUTTON} onClick={() => addToCalendar(title(shown.number), when, shown.callUrl)}>
            {selfPaced ? 'Adicionar o encontro 1 à agenda' : 'Adicionar à agenda'}
          </button>
        )}
      </div>
    </section>
  );
}

/** One stage: what to read and bring, the homework to hand in and the mentor's answer. */
function Detail({ stage, onChanged }: { stage: Stage; onChanged: () => Promise<void> }) {
  const n = stage.number;
  const homework = HOMEWORK[n] ?? [];
  const [checks, setChecks] = useState(stage.checks);
  const [quiz, setQuiz] = useState(() => QUIZ.map((_, i) => stage.quiz[i] ?? -1));
  const [link, setLink] = useState(stage.submission ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Saves go one after the other, so the last click is the one that stays.
  const queue = useRef(Promise.resolve());

  const allChecked = homework.every((_, i) => checks.includes(i));
  const quizOk = n !== 0 || QUIZ.every((q, i) => quiz[i] === q.answer);
  const save = (nextChecks: number[], nextQuiz: number[]) => {
    setError(null);
    queue.current = queue.current.then(() => api<void>('PUT', `/trail/${n}/work`, { checks: nextChecks, quiz: n === 0 ? nextQuiz : [] })).catch((err: unknown) => setError(errorMessage(err)));
  };

  async function deliver() {
    setBusy(true);
    setError(null);
    try {
      await queue.current;
      await api('PUT', `/trail/${n}/submission`, { text: link });
      await onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={title(n)} className={`${PANEL} min-w-0`}>
      <span className="mb-2.5 inline-block rounded-full bg-[var(--stop)] px-2.5 py-0.5 text-[13px] font-semibold">
        {n <= 0 ? 'Antes dos encontros' : `Encontro ${n}`} · {stage.done ? 'Concluída' : n <= 0 ? 'No seu ritmo' : 'Em andamento'}
      </span>
      <h2 className="m-0 text-2xl">{title(n)}</h2>
      <p className="m-0 mt-1 text-[var(--text-soft)]">
        {n === -1 ? 'É o que decide se chamam você para conversar.' : n === 0 ? 'A porta de entrada de todo processo: sem passar aqui, você não chega ao técnico.' : stage.meetingAt ? `${shortDate(stage.meetingAt)}, ${hour(stage.meetingAt)}, ao vivo` : 'Data a combinar, ao vivo'}
      </p>
      {n === -1 && <ProfileReading />}
      {n === 0 && <HrReading />}
      {n > 0 && (
        <div className={SECTION}>
          <h3 className="m-0 mb-2 text-[17px]">Traga para o encontro</h3>
          <ul className="m-0 list-disc pl-5">
            {BRING[n]?.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}
      {n === 3 && <StarReading />}
      {n === 0 && (
        <div className={SECTION}>
          <h3 className="m-0 mb-2 text-[17px]">Quiz rápido</h3>
          {QUIZ.map((q, i) => (
            <fieldset key={q.question} className="m-0 mb-3 border-0 p-0">
              <legend className="mb-2 p-0 font-semibold">
                {i + 1}. {q.question}
              </legend>
              <div className="flex flex-wrap gap-2">
                {q.options.map((option, k) => (
                  <Button
                    key={option}
                    size="sm"
                    variant={quiz[i] === k && k === q.answer ? 'primary' : 'secondary'}
                    aria-pressed={quiz[i] === k}
                    disabled={stage.delivered}
                    onClick={() => {
                      const next = quiz.map((a, j) => (j === i ? k : a));
                      setQuiz(next);
                      save(checks, next);
                    }}
                  >
                    {option}
                  </Button>
                ))}
              </div>
              {quiz[i] >= 0 && quiz[i] !== q.answer && <small className="text-[var(--warn-ink)]">Ainda não. Tente de novo.</small>}
            </fieldset>
          ))}
        </div>
      )}
      <div className={SECTION}>
        <h3 className="m-0 mb-2 text-[17px]">{n <= 0 ? 'Antes do encontro 1' : 'Tarefa até o próximo encontro'}</h3>
        {stage.task && <p className="whitespace-pre-wrap break-words">{stage.task}</p>}
        {homework.map((item, i) => (
          <label key={item} className="flex cursor-pointer items-start gap-2.5 border-b border-[var(--line)] py-2">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
              checked={stage.delivered || checks.includes(i)}
              disabled={stage.delivered}
              onChange={(e) => {
                const next = e.target.checked ? [...checks, i] : checks.filter((c) => c !== i);
                setChecks(next);
                save(next, quiz);
              }}
            />
            {item}
          </label>
        ))}
        {n === 1 && (
          <a href="https://www.scallex.co/" target="_blank" rel="noopener noreferrer" className={buttonClass({ size: 'sm' }, 'mt-2.5 no-underline')}>
            Ver vagas no Scallex
          </a>
        )}
        {error && <Notice tone="warn">{error}</Notice>}
        {stage.delivered ? (
          <p className={`${OK} mt-2.5 break-all`}>
            <Check />
            {n === 0 ? 'Etapa de RH concluída' : `Tarefa entregue${stage.submission ? `: ${stage.submission}` : ''}`}
          </p>
        ) : (
          <>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {n !== 0 && <input type="text" aria-label="Link da entrega" placeholder={n === -1 ? 'Link do currículo ou do seu LinkedIn' : 'Link da entrega (Drive, GitHub, gravação)'} maxLength={5000} value={link} onChange={(e) => setLink(e.target.value)} className={`${FIELD} flex-[1_1_14em]`} />}
              <Button variant="primary" disabled={busy || !allChecked || !quizOk} onClick={() => void deliver()}>
                {n === 0 ? 'Concluir etapa de RH' : 'Entregar tarefa'}
              </Button>
            </div>
            {(!allChecked || !quizOk) && <p className="m-0 mt-2 text-sm text-[var(--text-soft)]">{n === 0 ? 'Acerte o quiz e marque os itens para concluir.' : 'Marque todos os itens para entregar.'}</p>}
          </>
        )}
      </div>
      {n > 0 && (
          <div className={SECTION}>
            <h3 className="m-0 mb-2 text-[17px]">Para concluir esta etapa</h3>
            {stage.done ? (
              <p className={OK}>
                <Check />
                Etapa concluída
              </p>
            ) : (
              <ul className="m-0 list-none p-0 text-[15px]">
                <li className={stage.attended ? 'text-[var(--ok-ink)]' : ''}>{stage.attended ? 'Presença confirmada' : 'Falta a presença no encontro (o mentor marca)'}</li>
                <li className={stage.delivered ? 'text-[var(--ok-ink)]' : ''}>{stage.delivered ? 'Tarefa entregue' : 'Falta entregar a tarefa'}</li>
              </ul>
            )}
          </div>
      )}
      {n !== 0 && (
          <div className={SECTION}>
            <h3 className="m-0 mb-2 text-[17px]">Retorno do mentor</h3>
            {stage.scores.some(Boolean) && <Rubric scores={stage.scores} />}
            {stage.feedback ? <p className="m-0 mt-3 whitespace-pre-wrap rounded-lg bg-[var(--bg)] p-3 text-[15px]">{stage.feedback}</p> : <p className="m-0 text-[var(--text-soft)]">{n > 0 ? 'Aparece aqui depois do encontro.' : 'Aparece aqui quando o mentor revisar.'}</p>}
          </div>
      )}
    </section>
  );
}

/** "Início": the three guides, open to everyone from day one (they are also read inside their own stages). */
function Guides() {
  return (
    <section aria-label="Início" className={`${PANEL} min-w-0`}>
      <span className="mb-2.5 inline-block rounded-full bg-[var(--stop)] px-2.5 py-0.5 text-[13px] font-semibold">Aberto a todos</span>
      <h2 className="m-0 text-2xl">Início</h2>
      <p className="m-0 mt-1 text-[var(--text-soft)]">Os guias que você pode ler a qualquer momento, antes ou durante a mentoria.</p>
      <div className={SECTION}>
        <h3 className="m-0 mb-2 text-xl">Currículo e LinkedIn</h3>
        <ProfileReading />
      </div>
      <div className={SECTION}>
        <h3 className="m-0 mb-2 text-xl">Entrevista de RH</h3>
        <HrReading />
      </div>
      <div className={SECTION}>
        <h3 className="m-0 mb-2 text-xl">Histórias e comportamental</h3>
        <StarReading />
      </div>
    </section>
  );
}

/** The student's page: next step, progress, the trail on the left and the chosen stage on the right. */
export function StudentTrail() {
  const [stages, setStages] = useState<Stage[] | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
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

  if (!stages?.length) return error ? <Notice tone="warn">{error}</Notice> : null;
  const current = stages.find((s) => !s.done)?.number ?? 6;
  const showGuides = chosen === GUIDES;
  const open = stages.find((s) => s.number === (chosen ?? current)) ?? stages[0];

  return (
    <div className="flex flex-col gap-5">
      <Hero stages={stages} onOpen={setChosen} />
      <div>
        <div aria-hidden="true" className="grid grid-cols-8 gap-1.5">
          {stages.map((s) => (
            <span key={s.number} className={`h-2 rounded ${s.done ? 'bg-[var(--accent)]' : 'bg-[var(--stop)]'}`} />
          ))}
        </div>
        <p className="m-0 mt-1.5 text-sm text-[var(--text-soft)]">
          {stages.filter((s) => s.done).length} de {stages.length} etapas concluídas
        </p>
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(260px,340px)_minmax(0,1fr)]">
        <ol aria-label="Etapas" className="relative m-0 list-none p-0 before:absolute before:bottom-6 before:left-[28.5px] before:top-6 before:w-[3px] before:rounded-full before:bg-[var(--line)] before:content-['']">
          <li>
            <button type="button" aria-current={showGuides} onClick={() => setChosen(GUIDES)} className={step(showGuides)}>
              <StageBadge number={GUIDES} here={showGuides} />
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-snug">Início</span>
                <span className="block text-sm text-[var(--text-soft)]">Guias abertos a todos</span>
              </span>
            </button>
          </li>
          {stages.map((s) => {
            const here = !showGuides && s.number === open.number;
            return (
              <li key={s.number}>
                <button type="button" aria-current={here} onClick={() => setChosen(s.number)} className={step(here)}>
                  <StageBadge number={s.number} done={s.done} here={here} />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-snug">{title(s.number)}</span>
                    <span className="block text-sm text-[var(--text-soft)]">
                      {s.number > 0 && s.meetingAt ? `Encontro ${s.number}, ${shortDate(s.meetingAt)}` : stop(s.number)?.detail}
                      {s.done ? ' · Concluída' : ''}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {showGuides ? <Guides /> : <Detail key={`${open.number}-${open.delivered}`} stage={open} onChanged={load} />}
      </div>
    </div>
  );
}
