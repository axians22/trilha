import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useOptionalAuth } from '../auth/AuthContext.tsx';
import { errorMessage } from '../lib/api.ts';
import { firstName, ROLE_LABEL } from '../lib/sign-in.ts';
import { Avatar } from './ui/Avatar.tsx';
import { LogOut, Spinner } from './ui/icons.tsx';

const ITEM = 'flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100';

/**
 * The account in the header, like the roadpath dropdown: "Entrar" for a visitor; for a signed-in person the avatar,
 * which opens a menu with the name, the e-mail and the role, "Ver perfil" and "Sair". Closes with Esc or a click
 * outside.
 */
export function AccountMenu() {
  const auth = useOptionalAuth();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const buttonId = useId();

  useEffect(() => {
    if (!open) return;
    function onMouseDown(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const me = auth?.me;
  if (!auth || auth.loading) return null;
  if (!me) {
    return (
      // A plain link: the browser scrolls to the sign-in box on "/" (a router Link would not).
      <a href="/#entrar" className="btn btn-primary px-3 py-1.5">
        Entrar
      </a>
    );
  }

  async function signOut() {
    if (!auth) return;
    setError(null);
    setLeaving(true);
    try {
      // On success the route guards send the page to "/".
      await auth.logout();
    } catch (err) {
      setLeaving(false);
      setError(`Não foi possível sair. ${errorMessage(err)}`);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Conta de ${firstName(me.name, me.email)}`}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center rounded-full border-0 bg-transparent p-0 hover:ring-2 hover:ring-indigo-200"
      >
        <Avatar name={me.name} email={me.email} url={me.avatarUrl} size="sm" />
      </button>
      {open && (
        <div role="menu" aria-labelledby={buttonId} className="absolute top-full right-0 z-20 mt-2 min-w-60 rounded-lg border border-slate-200 bg-white shadow-md">
          <div className="border-b border-slate-200 px-4 py-3">
            <p className="m-0 truncate text-sm font-semibold text-slate-900">{me.name || firstName(me.name, me.email)}</p>
            <p className="m-0 truncate text-xs text-slate-500">{me.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">{ROLE_LABEL[me.role]}</span>
          </div>
          <div className="space-y-0.5 p-1">
            <Link role="menuitem" to="/perfil" className={ITEM} onClick={() => setOpen(false)}>
              Ver perfil
            </Link>
            <button role="menuitem" type="button" className={`${ITEM} border-0 bg-transparent`} aria-busy={leaving || undefined} disabled={leaving} onClick={() => void signOut()}>
              {leaving ? <Spinner size={16} /> : <LogOut size={16} />}
              Sair
            </button>
          </div>
          {error && (
            <p role="alert" className="m-0 border-t border-slate-200 px-4 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
