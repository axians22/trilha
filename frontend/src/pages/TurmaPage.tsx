import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { StudentPanel } from '../components/StudentPanel.tsx';
import { stop, stopLabel } from '../components/TrailSteps.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import { HOME_PATH } from '../lib/sign-in.ts';
import { FIELD, PANEL, type Stage, toLocalInput } from '../lib/trail.ts';

interface Students {
  items: { id: string; name: string | null; email: string; done: number; current: number; attended: boolean; delivered: boolean; started: boolean }[];
  total: number;
  summary: { today: number; hrDone: number; presentToday: number; waitingScore: number; behind: number };
}

const PAGE_SIZE = 20;

function StageForm({ stage }: { stage: Stage }) {
  const [when, setWhen] = useState(toLocalInput(stage.meetingAt));
  const [task, setTask] = useState(stage.task);
  const [callUrl, setCallUrl] = useState(stage.callUrl);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const title = stop(stage.number)?.title ?? '';

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage('');
    try {
      await api('PUT', `/stages/${stage.number}`, { meetingAt: when ? new Date(when).toISOString() : null, task, callUrl: callUrl.trim() });
      setMessage('Salvo.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <details className={PANEL}>
      <summary className="cursor-pointer font-semibold">
        {stopLabel(stage.number)}. {title}
      </summary>
      <form onSubmit={(e) => void save(e)} aria-label={title} className="mt-3 flex flex-col gap-2">
        {stage.number > 0 && (
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Data e hora do encontro
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={FIELD} />
          </label>
        )}
        {stage.number > 0 && (
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Link da chamada (https)
            <input type="url" value={callUrl} onChange={(e) => setCallUrl(e.target.value)} className={FIELD} />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Recado extra da tarefa (opcional)
          <textarea rows={3} maxLength={5000} value={task} onChange={(e) => setTask(e.target.value)} className={FIELD} />
        </label>
        {error && <Notice tone="warn">{error}</Notice>}
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm">
            Salvar
          </Button>
          <output className="text-sm text-[var(--ok-ink)]">{message}</output>
        </div>
      </form>
    </details>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-sm px-4 py-3.5">
      <strong className="block font-display text-[34px] font-medium leading-tight">{value}</strong>
      <span className="text-sm text-[var(--text-soft)]">{label}</span>
    </div>
  );
}

/** "/turma" (mentors): the class numbers, the table with the chosen student beside it, and each stage's settings. */
export function TurmaPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [students, setStudents] = useState<Students | null>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ stages: Stage[] }>('GET', '/trail').then(
      (res) => setStages(res.stages),
      (err: unknown) => setError(errorMessage(err)),
    );
  }, []);
  const load = useCallback(() => {
    api<Students>('GET', `/students?page=${page}&pageSize=${PAGE_SIZE}`).then(setStudents, (err: unknown) => setError(errorMessage(err)));
  }, [page]);
  useEffect(load, [load]);

  const pages = Math.max(1, Math.ceil((students?.total ?? 0) / PAGE_SIZE));
  const chosen = students?.items.find((s) => s.id === selected) ?? students?.items[0];
  const summary = students?.summary;

  return (
    <Layout>
      <div className="flex flex-col gap-5">
        <Link to={HOME_PATH} className="text-[var(--accent-ink)]">
          Voltar ao início
        </Link>
        <div>
          <h1 className="m-0 text-[clamp(28px,4vw,40px)]">Turma</h1>
          {students && (
            <p className="m-0 mt-1.5 text-[var(--text-soft)]">
              {students.total} {students.total === 1 ? 'aluno' : 'alunos'} · {summary?.today ? `encontro ${summary.today}, ${stop(summary.today)?.title}` : 'antes do primeiro encontro'}
            </p>
          )}
        </div>
        {error && <Notice tone="warn">{error}</Notice>}
        {students && summary && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11em),1fr))] gap-3">
            <Stat value={`${summary.hrDone}/${students.total}`} label="concluíram a etapa de RH" />
            {summary.today > 0 && <Stat value={`${summary.presentToday}/${students.total}`} label="presentes no último encontro" />}
            <Stat value={summary.waitingScore} label="mocks esperando sua nota" />
            <Stat value={summary.behind} label="alunos atrás da turma" />
          </div>
        )}
        {students?.total === 0 && <p className="m-0 text-[var(--text-soft)]">Nenhum aluno entrou ainda.</p>}
        {students && chosen && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-sm">
                <table className="w-full border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="text-[13px] text-[var(--text-soft)]">
                      {['Aluno', 'Etapa atual', 'Encontro', 'Tarefa'].map((h) => (
                        <th key={h} className="p-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.items.map((s) => (
                      <tr key={s.id} className={`border-t border-[var(--line)] ${s.id === chosen.id ? 'bg-[var(--stop)]' : ''}`}>
                        <td className="px-3">
                          <button type="button" aria-pressed={s.id === chosen.id} onClick={() => setSelected(s.id)} className="min-h-11 cursor-pointer border-0 bg-transparent p-0 text-left font-semibold text-[var(--text)]">
                            {s.name || s.email}
                          </button>
                        </td>
                        <td className="p-3">{s.current <= 0 ? stop(s.current)?.title : `${s.current}. ${stop(s.current)?.title}`}</td>
                        <td className="p-3">{s.current <= 0 ? 'No ritmo do aluno' : s.attended ? 'Presente' : s.current < (summary?.today ?? 0) ? 'Faltou' : 'A fazer'}</td>
                        <td className="p-3">{s.delivered ? 'Entregue' : s.started ? 'Em andamento' : 'Pendente'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pages > 1 && (
                <nav aria-label="Páginas" className="mt-3 flex items-center justify-between gap-3">
                  <Button size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Anterior
                  </Button>
                  <span>
                    Página {page} de {pages}
                  </span>
                  <Button size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                    Próxima
                  </Button>
                </nav>
              )}
            </div>
            <StudentPanel key={chosen.id} id={chosen.id} current={chosen.current} onChanged={load} />
          </div>
        )}
        <h2 className="m-0 mt-3 text-xl">Datas, chamadas e tarefas</h2>
        {stages.map((stage) => (
          <StageForm key={stage.number} stage={stage} />
        ))}
      </div>
    </Layout>
  );
}
