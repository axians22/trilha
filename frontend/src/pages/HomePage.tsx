import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext.tsx';
import { SignInOptions } from '../auth/SignInOptions.tsx';
import { Layout } from '../components/Layout.tsx';
import { TrailSteps } from '../components/TrailSteps.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { HOME_PATH, readSignInFailure, signInFailureMessage, withoutSignInFailure } from '../lib/sign-in.ts';

/**
 * "/" for a visitor: what the Trilha is, in a few lines, and the sign-in. On a phone the sign-in comes right after
 * the title (it is what the person came to do); on a desktop it sits in the right column, next to the trail.
 */
export function HomePage() {
  const { expired } = useAuth();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  // A provider sign-in that failed comes back as /?signin_error=<code>&provider=<p>. Read once, then the parameters
  // leave the address, so a reload or a shared link does not show the message again.
  const [failure] = useState(() => readSignInFailure(search));
  useEffect(() => {
    if (readSignInFailure(search)) void navigate({ pathname, search: withoutSignInFailure(search), hash }, { replace: true });
  }, [navigate, pathname, search, hash]);

  return (
    <Layout>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] md:gap-x-12 lg:gap-x-16">
        <section aria-labelledby="titulo" className="md:col-start-1 md:row-start-1">
          <p className="m-0 mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">Mentoria de entrevistas</p>
          <h1 id="titulo" className="m-0 text-[clamp(30px,4.4vw,44px)]">
            Chegue pronto à entrevista, uma etapa de cada vez.
          </h1>
          <p className="m-0 mt-4 max-w-[38rem] text-[17px] text-[var(--text-soft)]">
            A Trilha tem o currículo e LinkedIn, a entrevista de RH e seis encontros ao vivo de uma hora com o seu mentor. Todas as etapas ficam
            abertas desde o primeiro dia: você avança no seu ritmo, e cada uma é marcada como concluída quando você
            participa e entrega a tarefa.
          </p>
        </section>

        <section
          aria-labelledby="entrar"
          className="rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-sm p-5 sm:p-7 md:col-start-2 md:row-span-2 md:row-start-1 md:self-start"
        >
          <h2 id="entrar" className="m-0 text-2xl">
            Entrar
          </h2>
          <p className="m-0 mt-1.5 text-[15px] text-[var(--text-soft)]">Alunos e mentores entram por aqui.</p>
          <div className="mt-5 flex flex-col items-center gap-3">
            {failure && (
              <Notice tone="warn" className="w-full max-w-[320px]">
                {signInFailureMessage(failure)}
              </Notice>
            )}
            {expired && !failure && (
              <Notice className="w-full max-w-[320px]">Sua sessão terminou. Entre de novo para continuar.</Notice>
            )}
            <SignInOptions returnTo={HOME_PATH} onSignedIn={() => void navigate(HOME_PATH, { replace: true })} />
          </div>
          <p className="m-0 mt-5 border-t border-[var(--line)] pt-4 text-sm text-[var(--text-soft)]">
            Usamos só o seu nome, e-mail e foto da conta para identificar você.
          </p>
        </section>

        <section aria-labelledby="como-funciona" className="md:col-start-1 md:row-start-2">
          <h2 id="como-funciona" className="m-0 mb-4 text-xl">
            Como funciona
          </h2>
          <TrailSteps />
        </section>
      </div>
    </Layout>
  );
}
