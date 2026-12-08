import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { StageCard } from '../components/StageCard.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import type { Stage } from '../lib/trail.ts';

interface Student {
  name: string | null;
  email: string;
  stages: Stage[];
}

/** The submission as text; a lone https address becomes a link. */
function Delivered({ text }: { text: string }) {
  return (
    <div className="border-t border-[var(--line)] pt-3">
      <strong className="text-sm">Entrega</strong>
      <p className="m-0 whitespace-pre-wrap break-words">
        {/^https:\/\/\S+$/.test(text) ? (
          <a href={text} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-ink)]">
            {text}
          </a>
        ) : (
          text
        )}
      </p>
    </div>
  );
}

/** "/turma/:id" (mentors): one student's trail, with the attendance to mark. */
export function AlunoPage() {
  const { id = '' } = useParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<Student>('GET', `/students/${encodeURIComponent(id)}`).then(setStudent, (err: unknown) => setError(errorMessage(err))),
    [id],
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function mark(stage: number, attended: boolean) {
    setError(null);
    try {
      await api('PUT', `/students/${encodeURIComponent(id)}/stages/${stage}/attendance`, { attended });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Layout>
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <Link to="/turma" className="text-[var(--accent-ink)]">
          Voltar à turma
        </Link>
        {error && <Notice tone="warn">{error}</Notice>}
        {student && (
          <>
            <h1 className="m-0 break-words text-[clamp(26px,4vw,34px)]">{student.name || student.email}</h1>
            {student.stages.map((stage) => (
              <StageCard key={stage.number} stage={stage}>
                {stage.number > 0 && (
                  <label className="flex min-h-11 items-center gap-2 font-semibold">
                    <input type="checkbox" checked={stage.attended} onChange={(e) => void mark(stage.number, e.target.checked)} className="h-5 w-5" />
                    Presente no encontro
                  </label>
                )}
                {stage.submission && <Delivered text={stage.submission} />}
              </StageCard>
            ))}
          </>
        )}
      </div>
    </Layout>
  );
}
