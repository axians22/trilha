import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { z } from 'zod';
import { AppException, ErrorCode, ZodValidationPipe } from '../common/errors.js';
import { AppConfig } from '../config/env.js';
import { AccessPolicy } from './access-policy.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { parseCookies, sessionCookieName } from './cookies.js';
import { Public } from './decorators.js';
import { GoogleTokenVerifier } from './google-verifier.js';
import { OAuthService } from './oauth/oauth.service.js';
import { SessionService } from './session.service.js';
import { clearSessionCookie, setSessionCookie } from './session-cookie.js';
import { UsersService } from './users.service.js';

const googleLoginSchema = z.strictObject({ credential: z.string().min(10).max(8192) });

@Controller('auth')
export class AuthController {
  constructor(
    private readonly config: AppConfig,
    private readonly verifier: GoogleTokenVerifier,
    private readonly policy: AccessPolicy,
    private readonly users: UsersService,
    private readonly sessions: SessionService,
    private readonly oauth: OAuthService,
  ) {}

  /** Tells the sign-in page which options are configured (and Google's client id). */
  @Public()
  @Get('config')
  authConfig() {
    return {
      googleConfigured: Boolean(this.config.googleClientId),
      googleClientId: this.config.googleClientId ?? null,
      providers: this.oauth.enabled(),
    };
  }

  @Public()
  @Post('google')
  @HttpCode(200)
  async google(@Body(new ZodValidationPipe(googleLoginSchema)) body: z.output<typeof googleLoginSchema>, @Res({ passthrough: true }) res: Response) {
    const identity = await this.verifier.verify(body.credential);
    if (!(await this.policy.isAllowed(identity.email))) throw AppException.forbidden(ErrorCode.EMAIL_NOT_ALLOWED, 'This account is not allowed');
    // Checked before the upsert so a blocked account's profile stays as it was.
    const existing = await this.users.findByEmail(identity.email);
    if (existing && this.policy.isBlocked(existing)) throw AppException.forbidden(ErrorCode.ACCOUNT_BLOCKED, 'This account has been blocked.');
    const user = await this.users.upsertOnLogin(identity.email, identity.name, identity.avatarUrl ?? null);
    const { token, expiresAt } = await this.sessions.create(user.id);
    setSessionCookie(res, this.config.cookieSecure, token, expiresAt);
    return { user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, role: this.policy.roleOf(user) } };
  }

  /** Public so an expired session can still clear its cookie; the Origin check still applies. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token = parseCookies(req.headers.cookie)[sessionCookieName(this.config.cookieSecure)];
    if (token) await this.sessions.revoke(token);
    clearSessionCookie(res, this.config.cookieSecure);
  }
}
