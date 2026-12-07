import { codeMessage } from './api.ts';
import type { OAuthProviderId, Role } from './types.ts';

/** The order of the "Continuar com ..." buttons. */
export const OAUTH_PROVIDERS: readonly OAuthProviderId[] = ['microsoft', 'github', 'linkedin'];

export const PROVIDER_LABEL: Record<OAuthProviderId, string> = { microsoft: 'Microsoft', github: 'GitHub', linkedin: 'LinkedIn' };

/** The name with its article, for sentences: "falar com a Microsoft", "login com o GitHub". */
const PROVIDER_WITH_ARTICLE: Record<OAuthProviderId, string> = { microsoft: 'a Microsoft', github: 'o GitHub', linkedin: 'o LinkedIn' };

export const ROLE_LABEL: Record<Role, string> = { student: 'Aluno', mentor: 'Mentor' };

/** Where a signed-in person lands. */
export const HOME_PATH = '/inicio';

export function isOAuthProvider(value: unknown): value is OAuthProviderId {
  return typeof value === 'string' && (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

/**
 * Where a provider sign-in starts: a full-page navigation to the API, which sends the browser to the provider and,
 * once signed in, back to `returnTo` (a path of this site; the server accepts only relative paths).
 */
export function providerStartUrl(provider: OAuthProviderId, returnTo: string): string {
  return `/api/auth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`;
}

/** Why a provider sign-in did not finish, as the server says it on the way back (?signin_error=<code>). */
export interface SignInFailure {
  code: string;
  provider: OAuthProviderId | null;
}

export const SIGNIN_ERROR_PARAM = 'signin_error';
export const SIGNIN_PROVIDER_PARAM = 'provider';

/** The failure in the address, if the server sent the browser back with one. */
export function readSignInFailure(search: string): SignInFailure | null {
  const params = new URLSearchParams(search);
  const code = params.get(SIGNIN_ERROR_PARAM);
  if (!code) return null;
  const provider = params.get(SIGNIN_PROVIDER_PARAM);
  return { code, provider: isOAuthProvider(provider) ? provider : null };
}

/** The same query without the failure, so a reload does not show it again ("" when nothing is left). */
export function withoutSignInFailure(search: string): string {
  const params = new URLSearchParams(search);
  params.delete(SIGNIN_ERROR_PARAM);
  params.delete(SIGNIN_PROVIDER_PARAM);
  const rest = params.toString();
  return rest ? `?${rest}` : '';
}

/** The failure in plain words, with what to do next. Unknown codes get the generic line. */
export function signInFailureMessage({ code, provider }: SignInFailure): string {
  const account = provider ? `conta ${PROVIDER_LABEL[provider]}` : 'conta';
  const service = provider ? PROVIDER_WITH_ARTICLE[provider] : null;
  switch (code) {
    case 'cancelled':
      return 'O login foi cancelado.';
    case 'expired':
      return 'O login demorou demais ou foi aberto em outra aba. Tente de novo.';
    case 'email_unverified':
      return provider === 'microsoft'
        ? 'Sua conta Microsoft não informou um e-mail verificado. Use uma conta pessoal da Microsoft ou outra opção de login.'
        : `Sua ${account} não informou um e-mail verificado. Verifique o e-mail lá ou use outra opção de login.`;
    case 'not_allowed':
      return `Esta ${account} não tem acesso à Trilha.`;
    case 'blocked':
      return codeMessage('ACCOUNT_BLOCKED');
    case 'unavailable':
      return `Não conseguimos falar com ${service ?? 'o serviço de login'}. Tente de novo em instantes.`;
    case 'not_configured':
      return `O login com ${service ?? 'esta opção'} não está disponível agora. Use outra opção de login.`;
    default:
      return `O login com ${service ?? 'esta opção'} não terminou. Tente de novo.`;
  }
}

/** "Ana Maria Silva" -> "Ana"; no name -> the part of the e-mail before the @. */
export function firstName(name: string | null | undefined, email: string): string {
  const first = (name ?? '').trim().split(/\s+/)[0];
  return first || email.split('@')[0];
}
