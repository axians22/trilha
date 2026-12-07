import { Controller, Get, Param, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AppException } from '../../common/errors.js';
import { AppConfig } from '../../config/env.js';
import { parseCookies } from '../cookies.js';
import { Public } from '../decorators.js';
import { SessionService } from '../session.service.js';
import { setSessionCookie } from '../session-cookie.js';
import { clearAttemptCookie, deriveStateKey, newAttempt, oauthCookieName, openAttempt, sealAttempt, setAttemptCookie, stateMatches } from './oauth-state.js';
import { OAuthService } from './oauth.service.js';
import { isOAuthProvider, OAuthFailure, type OAuthProviderId } from './providers.js';

const MAX_CODE = 2048;

/**
 * Sign-in with Microsoft, GitHub and LinkedIn (plano-2026-11-08-login-social.md, copied for the Trilha in plano-2026-12-07-trilha-login.md). Both routes are top-level GET
 * navigations, so they are public and outside the Origin check; their protection is the sealed, single-use attempt
 * cookie with state (and PKCE and nonce). They only ever redirect to an origin in APP_ORIGINS.
 */
@Controller('auth')
export class OAuthController {
  private readonly stateKey: Buffer;

  constructor(
    private readonly config: AppConfig,
    private readonly oauth: OAuthService,
    private readonly sessions: SessionService,
  ) {
    this.stateKey = deriveStateKey(config.encryptionKey);
  }

  @Public()
  @Get(':provider/start')
  async start(@Param('provider') provider: string, @Query('returnTo') returnTo: unknown, @Req() req: Request, @Res() res: Response): Promise<void> {
    const p = this.provider(provider);
    const origin = this.originOf(req);
    noStore(res);
    const attempt = newAttempt(origin, returnTo);
    let url: string;
    try {
      url = await this.oauth.authorizeUrl(p, attempt);
    } catch (err) {
      if (err instanceof OAuthFailure) return this.fail(res, origin, p, err);
      throw err;
    }
    setAttemptCookie(res, this.config.cookieSecure, sealAttempt(attempt, this.stateKey, p));
    res.redirect(302, url);
  }

  @Public()
  @Get(':provider/callback')
  async callback(@Param('provider') provider: string, @Query() query: Record<string, unknown>, @Req() req: Request, @Res() res: Response): Promise<void> {
    const p = this.provider(provider);
    noStore(res);
    // The URL carries the code: never sent on as a Referer.
    res.setHeader('Referrer-Policy', 'no-referrer');
    const sealed = parseCookies(req.headers.cookie)[oauthCookieName(this.config.cookieSecure)];
    // Single use, whatever happens next.
    clearAttemptCookie(res, this.config.cookieSecure);
    const attempt = openAttempt(sealed, this.stateKey, p);
    const origin = attempt?.origin ?? this.originOf(req);
    try {
      if (typeof query.error === 'string') throw new OAuthFailure(query.error === 'access_denied' ? 'cancelled' : 'failed', `provider error ${query.error.slice(0, 40)}`);
      if (!attempt) throw new OAuthFailure('expired', 'attempt cookie missing, altered or expired');
      if (!stateMatches(attempt.state, query.state)) throw new OAuthFailure('expired', 'state mismatch');
      const code = query.code;
      if (typeof code !== 'string' || !code || code.length > MAX_CODE) throw new OAuthFailure('failed', 'code missing');
      const identity = await this.oauth.identify(p, code, attempt);
      const user = await this.oauth.signIn(identity);
      const { token, expiresAt } = await this.sessions.create(user.id);
      setSessionCookie(res, this.config.cookieSecure, token, expiresAt);
      res.redirect(303, `${origin}${attempt.returnTo}`);
    } catch (err) {
      if (err instanceof OAuthFailure) return this.fail(res, origin, p, err);
      throw err;
    }
  }

  private provider(value: string): OAuthProviderId {
    if (!isOAuthProvider(value)) throw AppException.notFound('Unknown sign-in provider');
    return value;
  }

  /** The APP_ORIGINS entry this request came through (by Host), else the first one. Never a value from the request. */
  private originOf(req: Request): string {
    const host = req.headers.host;
    const origins = this.config.appOrigins;
    return origins.find((o) => host !== undefined && new URL(o).host === host) ?? origins[0]!;
  }

  private fail(res: Response, origin: string, provider: OAuthProviderId, err: OAuthFailure): void {
    this.oauth.logFailure(provider, err);
    res.redirect(303, `${origin}/?signin_error=${err.code}&provider=${provider}`);
  }
}

function noStore(res: Response): void {
  res.setHeader('Cache-Control', 'no-store');
}
