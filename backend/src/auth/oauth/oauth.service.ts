import { Inject, Injectable, Logger } from '@nestjs/common';
import type { User } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AccessPolicy } from '../access-policy.js';
import { safeAvatarUrl } from '../google-verifier.js';
import { AppConfig, type OAuthCredentials } from '../../config/env.js';
import { codeChallenge, type OAuthAttempt } from './oauth-state.js';
import {
  decodeIdToken,
  githubIdentity,
  linkedinIdentity,
  microsoftIdentity,
  OAUTH_ENDPOINTS,
  OAUTH_PROVIDERS,
  type OAuthEndpoints,
  OAuthFailure,
  type OAuthProviderId,
  type VerifiedIdentity,
} from './providers.js';

const TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 64 * 1024;
const USER_AGENT = 'Trilha-SignIn';

/**
 * The server side of Microsoft, GitHub and LinkedIn sign-in (plano-2026-11-08-login-social.md, copied for the Trilha): builds the authorize
 * URL, exchanges the code directly with the provider over TLS, reads a verified identity and links it to an account.
 * Only fixed endpoints are called; no token, code or e-mail is ever logged.
 */
@Injectable()
export class OAuthService {
  private readonly logger = new Logger(OAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly policy: AccessPolicy,
    @Inject(OAUTH_ENDPOINTS) private readonly endpoints: OAuthEndpoints,
  ) {}

  /** Providers with credentials, for the sign-in page. */
  enabled(): OAuthProviderId[] {
    return OAUTH_PROVIDERS.filter((p) => this.config.oauth(p) !== null);
  }

  redirectUri(provider: OAuthProviderId, origin: string): string {
    return `${origin}/api/auth/${provider}/callback`;
  }

  async authorizeUrl(provider: OAuthProviderId, attempt: OAuthAttempt): Promise<string> {
    const creds = await this.requireCredentials(provider);
    const params = new URLSearchParams({ client_id: creds.clientId, redirect_uri: this.redirectUri(provider, attempt.origin), state: attempt.state, response_type: 'code' });
    if (provider === 'microsoft') {
      params.set('scope', 'openid profile email');
      params.set('response_mode', 'query');
      params.set('nonce', attempt.nonce);
      params.set('code_challenge', codeChallenge(attempt.verifier));
      params.set('code_challenge_method', 'S256');
      params.set('prompt', 'select_account');
      return `${this.endpoints.microsoft.authorize}?${params.toString()}`;
    }
    if (provider === 'github') {
      params.delete('response_type');
      params.set('scope', 'read:user user:email');
      params.set('allow_signup', 'true');
      params.set('code_challenge', codeChallenge(attempt.verifier));
      params.set('code_challenge_method', 'S256');
      return `${this.endpoints.github.authorize}?${params.toString()}`;
    }
    // LinkedIn has no PKCE for web apps; state, nonce and the client secret protect the flow.
    params.set('scope', 'openid profile email');
    params.set('nonce', attempt.nonce);
    return `${this.endpoints.linkedin.authorize}?${params.toString()}`;
  }

  /** Exchanges the code and returns the verified identity. Throws OAuthFailure. */
  async identify(provider: OAuthProviderId, code: string, attempt: OAuthAttempt): Promise<VerifiedIdentity> {
    const creds = await this.requireCredentials(provider);
    const redirectUri = this.redirectUri(provider, attempt.origin);
    const form: Record<string, string> = { grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: creds.clientId, client_secret: creds.clientSecret };
    if (provider === 'microsoft') {
      const token = await this.postForm(this.endpoints.microsoft.token, { ...form, code_verifier: attempt.verifier, scope: 'openid profile email' });
      return microsoftIdentity(decodeIdToken(token.id_token), { clientId: creds.clientId, nonce: attempt.nonce, issuerPrefix: this.endpoints.microsoft.issuerPrefix });
    }
    if (provider === 'github') {
      const token = await this.postForm(this.endpoints.github.token, { ...form, code_verifier: attempt.verifier });
      const access = this.accessToken(token);
      const headers = { Authorization: `Bearer ${access}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
      const [user, emails] = await Promise.all([this.getJson(`${this.endpoints.github.api}/user`, headers), this.getJson(`${this.endpoints.github.api}/user/emails`, headers)]);
      return githubIdentity(user, emails);
    }
    const token = await this.postForm(this.endpoints.linkedin.token, form);
    const claims = decodeIdToken(token.id_token);
    const userinfo = await this.getJson(this.endpoints.linkedin.userinfo, { Authorization: `Bearer ${this.accessToken(token)}` });
    return linkedinIdentity(claims, userinfo, { clientId: creds.clientId, nonce: attempt.nonce, issuers: this.endpoints.linkedin.issuers });
  }

  /**
   * The account for this identity: the one already linked to it, else the account with the same verified e-mail
   * (linked now), else a new account. Access rules (allow list, block) are applied by e-mail, as for Google.
   */
  async signIn(identity: VerifiedIdentity, now = new Date()): Promise<User> {
    const key = { provider_subject: { provider: identity.provider, subject: identity.subject } };
    const linked = await this.prisma.userIdentity.findUnique({ where: key, include: { user: true } });
    const email = linked?.user.email ?? identity.email;
    if (!(await this.policy.isAllowed(email))) throw new OAuthFailure('not_allowed', 'not on the allow list');
    const existing = linked?.user ?? (await this.prisma.user.findUnique({ where: { email } }));
    if (existing && this.policy.isBlocked(existing)) throw new OAuthFailure('blocked', 'account blocked');
    const avatarUrl = safeAvatarUrl(identity.avatarUrl);
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        create: { email, name: identity.name, avatarUrl, lastLoginAt: now },
        update: { lastLoginAt: now, ...(existing?.name ? {} : identity.name ? { name: identity.name } : {}), ...(avatarUrl && !existing?.avatarUrl ? { avatarUrl } : {}) },
      });
      await tx.userIdentity.upsert({
        where: key,
        create: { provider: identity.provider, subject: identity.subject, userId: user.id, email: identity.email, linkedAt: now, lastLoginAt: now },
        update: { email: identity.email, lastLoginAt: now },
      });
      return user;
    });
  }

  private async requireCredentials(provider: OAuthProviderId): Promise<OAuthCredentials> {
    const creds = this.config.oauth(provider);
    if (!creds) throw new OAuthFailure('not_configured', 'no credentials');
    return creds;
  }

  private accessToken(token: Record<string, unknown>): string {
    const access = token.access_token;
    if (typeof access !== 'string' || !access || access.length > 4096) throw new OAuthFailure('failed', 'access_token missing');
    return access;
  }

  private async postForm(url: string, form: Record<string, string>): Promise<Record<string, unknown>> {
    const body = await this.request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json', 'User-Agent': USER_AGENT },
      body: new URLSearchParams(form).toString(),
    });
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new OAuthFailure('failed', 'token answer');
    const b = body as Record<string, unknown>;
    // GitHub answers 200 with { error } for a bad or reused code.
    if (typeof b.error === 'string') throw new OAuthFailure('failed', `token error ${b.error.slice(0, 40)}`);
    return b;
  }

  private getJson(url: string, headers: Record<string, string>): Promise<unknown> {
    return this.request(url, { method: 'GET', headers: { ...headers, 'User-Agent': USER_AGENT } });
  }

  private async request(url: string, init: RequestInit): Promise<unknown> {
    let res: Response;
    try {
      res = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (err) {
      throw new OAuthFailure('unavailable', `network ${err instanceof Error ? err.name : 'error'}`);
    }
    const text = await this.readLimited(res);
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      // Handled below.
    }
    if (!res.ok) {
      const error = json && typeof json === 'object' && typeof (json as { error?: unknown }).error === 'string' ? (json as { error: string }).error.slice(0, 40) : '';
      throw new OAuthFailure(res.status >= 500 ? 'unavailable' : 'failed', `http ${res.status} ${error}`.trim());
    }
    if (json === null) throw new OAuthFailure('failed', 'invalid JSON');
    return json;
  }

  private async readLimited(res: Response): Promise<string> {
    const reader = res.body?.getReader();
    if (!reader) return '';
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new OAuthFailure('failed', 'answer too large');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  }

  /** For the log: provider and short reason only. */
  logFailure(provider: OAuthProviderId, err: OAuthFailure): void {
    this.logger.warn(`${provider} sign-in failed (${err.code}: ${err.reason})`);
  }
}
