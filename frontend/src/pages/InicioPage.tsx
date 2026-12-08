import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext.tsx';
import { Layout } from '../components/Layout.tsx';
import { StudentTrail } from '../components/StudentTrail.tsx';
import { Avatar } from '../components/ui/Avatar.tsx';
import { Button } from '../components/ui/Button.tsx';
import { LogOut, Spinner } from '../components/ui/icons.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { errorMessage } from '../lib/api.ts';
import { firstName, ROLE_LABEL } from '../lib/sign-in.ts';
import type { Me } from '../lib/types.ts';

/** "/inicio": the signed-in person's start page. A student sees the trail; a mentor, the way to the class and the invitations. */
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
      <div className={`mx-auto flex flex-col gap-5 ${me.role === 'mentor' ? 'max-w-[720px]' : ''}`}>
        {error && <Notice tone="warn">{error}</Notice>}
        {me.role === 'student' ? (
          <>
            <div className="flex items-center justify-end gap-2.5 text-[15px] text-[var(--text-soft)]">
              <h1 className="m-0 font-sans text-[15px] font-normal tracking-normal">Olá, {name}</h1>
              <span className="sr-only">{ROLE_LABEL[me.role]}</span>
              <Avatar name={me.name} email={me.email} url={me.avatarUrl} />
            </div>
            <StudentTrail />
          </>
        ) : (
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
          {me.role === 'mentor' && (
            <nav aria-label="Mentoria" className="mt-6 flex flex-wrap gap-x-6 border-t border-[var(--line)] pt-4">
              <Link to="/turma" className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-ink)]">
                Acompanhar a turma
              </Link>
              <Link to="/convites" className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-ink)]">
                Gerenciar convites
              </Link>
            </nav>
          )}
        </section>
        )}
      </div>
    </Layout>
  );
}
