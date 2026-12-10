import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { StudentTrail } from '../components/StudentTrail.tsx';
import { Avatar } from '../components/ui/Avatar.tsx';
import { firstName, ROLE_LABEL } from '../lib/sign-in.ts';
import type { Me } from '../lib/types.ts';

/** "/inicio": the signed-in person's start page. A student sees the trail; a mentor, the way to the class and the invitations. The account (profile, sign out) is in the header. */
export function InicioPage({ me }: { me: Me }) {
  const name = firstName(me.name, me.email);

  return (
    <Layout>
      <div className={`mx-auto flex flex-col gap-5 ${me.role === 'mentor' ? 'max-w-[720px]' : ''}`}>
        {me.role === 'student' ? (
          <>
            {/* The avatar is in the header (AccountMenu); the greeting stays for screen readers. */}
            <h1 className="sr-only">Olá, {name}</h1>
            <span className="sr-only">{ROLE_LABEL[me.role]}</span>
            <StudentTrail />
          </>
        ) : (
        <section aria-labelledby="ola" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-sm p-5 sm:p-7">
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
