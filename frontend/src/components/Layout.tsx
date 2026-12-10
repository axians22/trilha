import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { useOptionalMe } from '../auth/AuthContext.tsx';
import { HOME_PATH } from '../lib/sign-in.ts';
import { AccountMenu } from './AccountMenu.tsx';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `btn px-3 py-1.5 ${isActive ? 'bg-indigo-50 text-indigo-700' : 'btn-ghost'}`;

/**
 * The page frame, as in roadpath: a sticky white bar (the Trilha name in indigo; for a signed-in person the links to
 * the start, the studies and, for mentors, the script; then the account: "Entrar", or the avatar with the profile and the way out), a skip link, and the content
 * in a centred column. The bar is 57px tall: the studies' sticky topic header sits right under it (estudos/ui.jsx).
 */
export function Layout({ children }: { children: ReactNode }) {
  const me = useOptionalMe();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-semibold text-slate-900 shadow focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/" className="text-xl font-bold tracking-tight text-indigo-600">
            Trilha
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
            {me && (
              <>
                <NavLink to={HOME_PATH} className={linkClass}>
                  Início
                </NavLink>
                <NavLink to="/aprender" className={linkClass}>
                  Aprender
                </NavLink>
                {me.role === 'mentor' && (
                  <NavLink to="/roteiro" className={linkClass}>
                    Roteiro
                  </NavLink>
                )}
              </>
            )}
            <AccountMenu />
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 outline-none sm:px-6">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[1120px] px-4 pb-8 text-sm text-slate-500 sm:px-6">
        Trilha, mentoria de entrevistas. Parceira do Scallex.
      </footer>
    </div>
  );
}
