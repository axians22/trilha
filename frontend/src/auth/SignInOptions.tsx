import { type ComponentType, useEffect, useState } from 'react';
import { InAppBrowserHint } from '../components/InAppBrowserHint.tsx';
import { Button } from '../components/ui/Button.tsx';
import { GitHubLogo, type IconProps, LinkedInLogo, MicrosoftLogo, Spinner } from '../components/ui/icons.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import { OAUTH_PROVIDERS, PROVIDER_LABEL, providerStartUrl } from '../lib/sign-in.ts';
import type { AuthConfig, OAuthProviderId } from '../lib/types.ts';
import { GoogleSignIn } from './GoogleSignIn.tsx';

const LOGO: Record<OAuthProviderId, ComponentType<IconProps>> = { microsoft: MicrosoftLogo, github: GitHubLogo, linkedin: LinkedInLogo };

/** A pill up to 320 px wide like Google's, so the options read as one list; 44 px high (touch target). */
const PROVIDER_BUTTON = 'w-full max-w-[320px]! gap-2.5 rounded-full';

/**
 * Every sign-in the server offers, one under the other: Google's button, then "Continuar com Microsoft / GitHub /
 * LinkedIn" for the providers that have credentials (GET /api/auth/config). A provider sign-in leaves the page
 * (window.location.assign to the API, which redirects to the provider) and comes back to `returnTo` signed in;
 * meanwhile the pressed button shows a spinner and the others are out of reach.
 */
export function SignInOptions({ returnTo, onSignedIn }: { returnTo: string; onSignedIn: () => void }) {
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<OAuthProviderId | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<AuthConfig>('GET', '/auth/config').then(
      (c) => !cancelled && setConfig(c),
      (e: unknown) => !cancelled && setLoadError(errorMessage(e)),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // Back from the provider's page with the browser's Back button: the page comes from the back-forward cache, still
  // "on its way". The buttons work again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setLeaving(null);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  if (loadError) return <Notice tone="warn" className="w-full max-w-[320px]">{loadError}</Notice>;
  if (!config) {
    return (
      <output className="flex min-h-11 items-center gap-2 text-sm text-[var(--text-soft)]">
        <Spinner size={16} />
        Carregando opções de login…
      </output>
    );
  }

  const providers = OAUTH_PROVIDERS.filter((p) => config.providers?.includes(p));
  if (!config.googleConfigured && providers.length === 0) {
    return (
      <Notice className="w-full max-w-[320px]">
        O login ainda não está disponível neste servidor. Tente de novo mais tarde.
      </Notice>
    );
  }

  function go(provider: OAuthProviderId) {
    if (leaving) return;
    setLeaving(provider);
    window.location.assign(providerStartUrl(provider, returnTo));
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Inside an app's browser Google refuses the sign-in: say so, with the way out, before the click. */}
      {config.googleConfigured && <InAppBrowserHint />}
      <GoogleSignIn config={config} onSignedIn={onSignedIn} disabled={leaving !== null} />
      {providers.map((p) => {
        const Logo = LOGO[p];
        const pressed = leaving === p;
        return (
          <Button
            key={p}
            className={`${PROVIDER_BUTTON} ${pressed ? 'aria-disabled:opacity-100' : ''}`}
            icon={pressed ? <Spinner size={18} /> : <Logo size={18} />}
            aria-disabled={leaving !== null || undefined}
            aria-busy={pressed || undefined}
            onClick={() => go(p)}
          >
            {pressed ? `Abrindo ${PROVIDER_LABEL[p]}…` : `Continuar com ${PROVIDER_LABEL[p]}`}
          </Button>
        );
      })}
    </div>
  );
}
