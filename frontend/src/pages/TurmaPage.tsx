import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { STOPS } from '../components/TrailSteps.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import { HOME_PATH } from '../lib/sign-in.ts';
import { FIELD, PANEL, type Stage, toLocalInput } from '../lib/trail.ts';

interface Students {
  items: { id: string; name: string | null; email: string; done: number }[];
  total: number;
}

const PAGE_SIZE = 20;

function StageForm({ stage }: { stage: Stage }) {
  const [when, setWhen] = useState(toLocalInput(stage.meetingAt));
  const [task, setTask] = useState(stage.task);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const title = STOPS[stage.number]?.title ?? '';

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage('');
    try {
      await api('PUT', `/stages/${stage.number}`, { meetingAt: when ? new Date(when).toISOString() : null, task });
      setMessage('Salvo.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <details className={PANEL}>
      <summary className="cursor-pointer font-semibold">
        {stage.number === 0 ? 'RH' : stage.number}. {title}
      </summary>
      <form onSubmit={(e) => void save(e)} aria-label={title} className="mt-3 flex flex-col gap-2">
        {stage.number > 0 && (
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Data e hora do encontro
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={FIELD} />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Tarefa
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

/** "/turma" (mentors): the students and, for the whole class, each stage's date and homework. */
export function TurmaPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [students, setStudents] = useState<Students | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ stages: Stage[] }>('GET', '/trail').then(
      (res) => setStages(res.stages),
      (err: unknown) => setError(errorMessage(err)),
    );
  }, []);
  useEffect(() => {
    api<Students>('GET', `/students?page=${page}&pageSize=${PAGE_SIZE}`).then(setStudents, (err: unknown) => setError(errorMessage(err)));
  }, [page]);

  const pages = Math.max(1, Math.ceil((students?.total ?? 0) / PAGE_SIZE));

  return (
    <Layout>
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <Link to={HOME_PATH} className="text-[var(--accent-ink)]">
          Voltar ao início
        </Link>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)]">Turma</h1>
        {error && <Notice tone="warn">{error}</Notice>}
        <section className={PANEL}>
          <h2 className="m-0 text-lg">Alunos{students ? ` (${students.total})` : ''}</h2>
          {students?.total === 0 && <p className="text-[var(--text-soft)]">Nenhum aluno entrou ainda.</p>}
          <ul className="m-0 list-none p-0">
            {students?.items.map((s) => (
              <li key={s.id} className="border-b border-[var(--line)]">
                <Link to={`/turma/${s.id}`} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2 text-[var(--text)]">
                  <span className="min-w-0 break-all font-semibold">{s.name || s.email}</span>
                  <span className="text-sm text-[var(--text-soft)]">{s.done} de 7 concluídas</span>
                </Link>
              </li>
            ))}
          </ul>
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
        </section>
        <h2 className="m-0 text-xl">Datas e tarefas</h2>
        {stages.map((stage) => (
          <StageForm key={stage.number} stage={stage} />
        ))}
      </div>
    </Layout>
  );
}
