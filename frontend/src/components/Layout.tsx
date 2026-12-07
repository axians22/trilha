import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ThemeSelect } from './ThemeSelect.tsx';
import { TrailMark } from './ui/icons.tsx';

/**
 * The page frame: the ink header bar (the Trilha mark, and `actions` on the right, e.g. the account), a skip link,
 * and the main content in a centred column.
 */
export function Layout({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-[10px] bg-[var(--panel)] px-4 py-3 font-semibold text-[var(--text)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <header className="on-bar border-b-[3px] border-[var(--accent)] bg-[var(--bar-bg)] text-[var(--bar-text)]">
        <div className="mx-auto flex min-h-16 w-full max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-h-11 items-center gap-2.5 rounded-[10px] font-display text-[22px] font-semibold text-[var(--bar-text)] no-underline">
            <TrailMark size={28} />
            Trilha
          </Link>
          <div className="flex items-center gap-3">
            <ThemeSelect />
            {actions}
          </div>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 outline-none sm:px-6 sm:py-12">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[1120px] px-4 pb-8 text-sm text-[var(--text-soft)] sm:px-6">
        Trilha, mentoria de entrevistas. Parceira do Scallex.
      </footer>
    </div>
  );
}
