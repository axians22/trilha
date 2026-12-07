import { useEffect, useRef, useState } from 'react';
import { Spinner } from '../components/ui/icons.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import { type ResolvedTheme, useResolvedTheme } from '../lib/theme.ts';
import type { AuthConfig } from '../lib/types.ts';
import { useAuth } from './AuthContext.tsx';

interface GoogleId {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';

/** Google's button is 200 to 400 px wide; 320 fits the sign-in panel and a 390 px phone. */
const BUTTON_MAX_WIDTH = 320;
const BUTTON_MIN_WIDTH = 200;

/**
 * Options for google.accounts.id.renderButton: a dark pill on the dark theme, the bordered white pill on the light
 * one, in Portuguese like the rest of the site. `available` is the room the container has (0 when unknown).
 */
export function googleButtonOptions(theme: ResolvedTheme, available: number) {
  const width = available > 0 ? Math.max(BUTTON_MIN_WIDTH, Math.min(BUTTON_MAX_WIDTH, Math.floor(available))) : BUTTON_MAX_WIDTH;
  return {
    type: 'standard',
    theme: theme === 'dark' ? 'filled_black' : 'outline',
    size: 'large',
    text: 'continue_with',
    shape: 'pill',
    logo_alignment: 'left',
    width,
    locale: 'pt-BR',
  } as const;
}

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    const script = existing ?? Object.assign(document.createElement('script'), { src: GIS_SRC, async: true, defer: true });
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Google script failed to load')), { once: true });
    if (!existing) document.head.append(script);
  });
}

/**
 * Google Identity Services is initialized once per page (a second initialize logs a warning); the credential goes
 * to whichever button is on screen now.
 */
let initialized: { id: GoogleId; clientId: string } | null = null;
let onCredential: ((credential: string) => void) | null = null;

function initializeOnce(id: GoogleId, clientId: string) {
  if (initialized?.id === id && initialized.clientId === clientId) return;
  id.initialize({ client_id: clientId, callback: ({ credential }) => onCredential?.(credential) });
  initialized = { id, clientId };
}

/**
 * The Google sign-in: loads the GIS script, renders Google's button and sends the credential to the backend
 * (POST /api/auth/google). Once the session cookie is set it reloads the person and calls `onSignedIn`. `disabled`
 * while another sign-in is on its way (a provider redirect): the button is greyed out and out of reach (inert).
 */
export function GoogleSignIn({ config, onSignedIn, disabled = false }: { config: AuthConfig; onSignedIn?: () => void; disabled?: boolean }) {
  const { refresh } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const theme = useResolvedTheme();
  const onSignedInRef = useRef(onSignedIn);
  useEffect(() => {
    onSignedInRef.current = onSignedIn;
  }, [onSignedIn]);

  const clientId = config.googleConfigured ? config.googleClientId : null;

  // Where the credential goes: this component, while it is on screen.
  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    const handle = (credential: string) => {
      setError(null);
      setSigningIn(true);
      api('POST', '/auth/google', { credential })
        .then(() => refresh())
        .then((me) => {
          if (cancelled) return;
          setSigningIn(false);
          if (me) onSignedInRef.current?.();
          else setError('O login com o Google falhou. Tente de novo.');
        })
        .catch((e: unknown) => {
          if (cancelled) return;
          setSigningIn(false);
          setError(errorMessage(e));
        });
    };
    onCredential = handle;
    return () => {
      cancelled = true;
      if (onCredential === handle) onCredential = null;
    };
  }, [clientId, refresh]);

  // Google's button, drawn again whenever the theme changes.
  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        const el = buttonRef.current;
        if (cancelled || !el || !window.google) return;
        initializeOnce(window.google.accounts.id, clientId);
        el.replaceChildren();
        window.google.accounts.id.renderButton(el, googleButtonOptions(theme, el.clientWidth));
      })
      .catch(() => !cancelled && setError('Não foi possível carregar o login do Google. Verifique a internet.'));
    return () => {
      cancelled = true;
    };
  }, [clientId, theme]);

  if (!clientId) return null;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/*
        Google draws its own button (an iframe) here; the height is reserved so the panel does not jump. The iframe's
        page is light-scheme: inheriting the dark color-scheme would paint an opaque white box behind it, so the
        container says "light" (the button itself follows the theme through googleButtonOptions).
      */}
      <div
        ref={buttonRef}
        data-testid="google-button"
        inert={disabled}
        className={`flex min-h-11 w-full max-w-[320px] items-center justify-center bg-transparent transition-opacity [color-scheme:light] ${disabled ? 'opacity-50' : ''}`}
      />
      {signingIn && (
        <output className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
          <Spinner size={16} />
          Entrando…
        </output>
      )}
      {error && (
        <Notice tone="warn" className="w-full max-w-[320px]">
          {error}
        </Notice>
      )}
    </div>
  );
}
