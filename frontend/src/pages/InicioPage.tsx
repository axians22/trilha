import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext.tsx';
import { Layout } from '../components/Layout.tsx';
import { Avatar } from '../components/ui/Avatar.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Calendar, LogOut, Spinner } from '../components/ui/icons.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { errorMessage } from '../lib/api.ts';
import { firstName, ROLE_LABEL } from '../lib/sign-in.ts';
import type { Me } from '../lib/types.ts';

/** What arrives in the next phase, said for each role. */
const NEXT_PHASE: Record<Me['role'], string> = {
  student:
    'Sua trilha chega na próxima fase. Aqui você vai ver as etapas, a data do próximo encontro e o que falta para concluir cada uma.',
  mentor: 'Sua turma chega na próxima fase. Aqui você vai ver os alunos, os encontros marcados e o que cada um entregou.',
};

/** "/inicio": the signed-in person's start page. Phase 1 only greets them and lets them sign out. */
export function InicioPage({ me }: { me: Me }) {
  const { logout } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = firstName(me.name, me.email);

  async function signOut() {
    setError(null);
    setLeaving(true);
    try {
      // On success the route guard sends the page to "/" (this page unmounts).
      await logout();
    } catch (err) {
      setLeaving(false);
      setError(`Não foi possível sair. ${errorMessage(err)}`);
    }
  }

  // The avatar and the name are in the page itself, so the bar only holds the way out.
  const actions = (
    <Button
      variant="bar"
      size="sm"
      icon={leaving ? <Spinner size={16} /> : <LogOut size={16} />}
      aria-busy={leaving || undefined}
      disabled={leaving}
      onClick={() => void signOut()}
    >
      Sair
    </Button>
  );

  return (
    <Layout actions={actions}>
      <div className="mx-auto flex max-w-[720px] flex-col gap-5">
        {error && <Notice tone="warn">{error}</Notice>}
        <section aria-labelledby="ola" className="rounded-[18px] border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <Avatar name={me.name} email={me.email} url={me.avatarUrl} size="lg" />
            <div className="min-w-0">
              <h1 id="ola" className="m-0 break-words text-[clamp(26px,4vw,34px)]">
                Olá, {name}
              </h1>
              <p className="m-0 mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-[var(--text-soft)]">
                <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--on-accent)]">
                  {ROLE_LABEL[me.role]}
                </span>
                <span className="min-w-0 break-all">{me.email}</span>
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-3 border-t border-[var(--line)] pt-5">
            <Calendar size={20} className="mt-0.5 text-[var(--accent-ink)]" />
            <div className="min-w-0">
              <h2 className="m-0 text-lg">{me.role === 'mentor' ? 'Sua turma' : 'Sua trilha'}</h2>
              <p className="m-0 mt-1 text-[15px] text-[var(--text-soft)]">{NEXT_PHASE[me.role]}</p>
            </div>
          </div>
          {me.role === 'mentor' && (
            <Link to="/convites" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[var(--accent-ink)]">
              Gerenciar convites
            </Link>
          )}
        </section>
      </div>
    </Layout>
  );
}
