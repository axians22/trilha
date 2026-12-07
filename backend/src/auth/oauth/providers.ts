/**
 * Microsoft, GitHub and LinkedIn sign-in (plano-2026-11-08-login-social.md): fixed endpoints and the rules that turn
 * a provider's answer into a verified identity. Pure functions, no network.
 */

export const OAUTH_PROVIDERS = ['microsoft', 'github', 'linkedin'] as const;
export type OAuthProviderId = (typeof OAUTH_PROVIDERS)[number];

export const isOAuthProvider = (v: unknown): v is OAuthProviderId => typeof v === 'string' && (OAUTH_PROVIDERS as readonly string[]).includes(v);

export interface OAuthEndpoints {
  microsoft: { authorize: string; token: string; issuerPrefix: string };
  github: { authorize: string; token: string; api: string };
  linkedin: { authorize: string; token: string; userinfo: string; issuers: readonly string[] };
}

/** The real endpoints; only tests replace them (DI token OAUTH_ENDPOINTS). */
export const OAUTH_ENDPOINTS_DEFAULT: OAuthEndpoints = {
  microsoft: {
    // "common": personal Microsoft accounts and work or school accounts of any organization.
    authorize: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    token: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    issuerPrefix: 'https://login.microsoftonline.com/',
  },
  github: { authorize: 'https://github.com/login/oauth/authorize', token: 'https://github.com/login/oauth/access_token', api: 'https://api.github.com' },
  linkedin: {
    authorize: 'https://www.linkedin.com/oauth/v2/authorization',
    token: 'https://www.linkedin.com/oauth/v2/accessToken',
    userinfo: 'https://api.linkedin.com/v2/userinfo',
    // The ID token's "iss" is the issuer of the discovery document
    // (https://www.linkedin.com/oauth/.well-known/openid-configuration); LinkedIn's documentation shows it without
    // "/oauth", so both are accepted.
    issuers: ['https://www.linkedin.com/oauth', 'https://www.linkedin.com'],
  },
};

export const OAUTH_ENDPOINTS = Symbol('OAUTH_ENDPOINTS');

export const PROVIDER_LABEL: Record<OAuthProviderId, string> = { microsoft: 'Microsoft', github: 'GitHub', linkedin: 'LinkedIn' };

/** Why a sign-in did not complete; sent back to the app as ?signin_error=<code> (never details). */
export type OAuthErrorCode = 'cancelled' | 'expired' | 'email_unverified' | 'not_allowed' | 'blocked' | 'unavailable' | 'not_configured' | 'failed';

export class OAuthFailure extends Error {
  constructor(
    readonly code: OAuthErrorCode,
    /** For the log only: a short reason, never a token, code or e-mail. */
    readonly reason: string,
  ) {
    super(`${code}: ${reason}`);
    this.name = 'OAuthFailure';
  }
}

export interface VerifiedIdentity {
  provider: OAuthProviderId;
  subject: string;
  /** Lowercase, verified by the provider. */
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

/** Personal Microsoft accounts (Outlook, Hotmail, Live): Microsoft owns and verifies these addresses. */
export const MICROSOFT_CONSUMERS_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Allowed clock difference with the provider, in seconds. */
const SKEW_S = 300;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,63}$/;

const cleanEmail = (v: unknown): string | null => (typeof v === 'string' && v.length <= 254 && EMAIL.test(v.trim()) ? v.trim().toLowerCase() : null);
const cleanName = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 120) : null);

/**
 * The payload of an ID token received straight from the token endpoint over TLS. OIDC Core 3.1.3.7 lets the TLS
 * connection vouch for the issuer in place of the signature; the claims are still checked by the caller.
 */
export function decodeIdToken(token: unknown): Record<string, unknown> {
  if (typeof token !== 'string' || token.length > 16_384) throw new OAuthFailure('failed', 'id_token missing');
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) throw new OAuthFailure('failed', 'id_token malformed');
  try {
    const payload: unknown = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('not an object');
    return payload as Record<string, unknown>;
  } catch {
    throw new OAuthFailure('failed', 'id_token payload');
  }
}

/** iss, aud, exp, iat and nonce, as OIDC Core 3.1.3.7 asks. `nonceRequired`: the provider always echoes it. */
export function checkIdTokenClaims(
  claims: Record<string, unknown>,
  expect: { issuer: string | readonly string[]; clientId: string; nonce: string; nonceRequired: boolean },
  nowS = Math.floor(Date.now() / 1000),
): void {
  const issuers = typeof expect.issuer === 'string' ? [expect.issuer] : expect.issuer;
  if (typeof claims.iss !== 'string' || !issuers.includes(claims.iss)) throw new OAuthFailure('failed', 'id_token issuer');
  const aud = claims.aud;
  if (!(aud === expect.clientId || (Array.isArray(aud) && aud.length === 1 && aud[0] === expect.clientId))) throw new OAuthFailure('failed', 'id_token audience');
  if (typeof claims.exp !== 'number' || claims.exp + SKEW_S < nowS) throw new OAuthFailure('failed', 'id_token expired');
  if (typeof claims.iat === 'number' && claims.iat - SKEW_S > nowS) throw new OAuthFailure('failed', 'id_token from the future');
  if (claims.nonce !== undefined || expect.nonceRequired) {
    if (claims.nonce !== expect.nonce) throw new OAuthFailure('failed', 'id_token nonce');
  }
}

/**
 * Microsoft: the identity is tenant + object id (Microsoft's advice). The e-mail is trusted only for personal accounts
 * or when the tenant verified its domain (optional claim xms_edov) — an unverified "email" claim can be set by
 * anyone with a tenant ("nOAuth").
 */
export function microsoftIdentity(claims: Record<string, unknown>, expect: { clientId: string; nonce: string; issuerPrefix: string }, nowS?: number): VerifiedIdentity {
  const tid = claims.tid;
  const oid = claims.oid;
  if (typeof tid !== 'string' || !GUID.test(tid) || typeof oid !== 'string' || !GUID.test(oid)) throw new OAuthFailure('failed', 'microsoft tid/oid');
  checkIdTokenClaims(claims, { issuer: `${expect.issuerPrefix}${tid}/v2.0`, clientId: expect.clientId, nonce: expect.nonce, nonceRequired: true }, nowS);
  const email = cleanEmail(claims.email);
  const verified = tid.toLowerCase() === MICROSOFT_CONSUMERS_TENANT || claims.xms_edov === true || claims.xms_edov === 1 || claims.xms_edov === '1' || claims.xms_edov === 'true';
  if (!email || !verified) throw new OAuthFailure('email_unverified', 'microsoft e-mail not verified');
  return { provider: 'microsoft', subject: `${tid.toLowerCase()}:${oid.toLowerCase()}`, email, name: cleanName(claims.name), avatarUrl: null };
}

/** GitHub: the primary, verified address from /user/emails (the profile e-mail can be anything, or hidden). */
export function githubIdentity(user: unknown, emails: unknown): VerifiedIdentity {
  const u = (user ?? {}) as Record<string, unknown>;
  if (typeof u.id !== 'number' || !Number.isSafeInteger(u.id) || u.id <= 0) throw new OAuthFailure('failed', 'github user id');
  const list = Array.isArray(emails) ? (emails as Record<string, unknown>[]) : [];
  const primary = list.find((e) => e && e.primary === true && e.verified === true);
  const email = cleanEmail(primary?.email);
  if (!email) throw new OAuthFailure('email_unverified', 'github primary e-mail not verified');
  return { provider: 'github', subject: String(u.id), email, name: cleanName(u.name) ?? cleanName(u.login), avatarUrl: typeof u.avatar_url === 'string' ? u.avatar_url : null };
}

/** LinkedIn: ID token claims checked, then userinfo for the e-mail (must be verified and belong to the same sub). */
export function linkedinIdentity(
  claims: Record<string, unknown>,
  userinfo: unknown,
  expect: { clientId: string; nonce: string; issuers: readonly string[] },
  nowS?: number,
): VerifiedIdentity {
  // LinkedIn does not document echoing the nonce: checked when present (state + client secret protect the flow).
  checkIdTokenClaims(claims, { issuer: expect.issuers, clientId: expect.clientId, nonce: expect.nonce, nonceRequired: false }, nowS);
  const sub = claims.sub;
  const info = (userinfo ?? {}) as Record<string, unknown>;
  if (typeof sub !== 'string' || !sub || sub.length > 200 || info.sub !== sub) throw new OAuthFailure('failed', 'linkedin sub');
  const email = cleanEmail(info.email);
  if (!email || info.email_verified !== true) throw new OAuthFailure('email_unverified', 'linkedin e-mail not verified');
  return { provider: 'linkedin', subject: sub, email, name: cleanName(info.name), avatarUrl: typeof info.picture === 'string' ? info.picture : null };
}
