import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { AppException, ErrorCode } from '../common/errors.js';
import { AppConfig } from '../config/env.js';
import type { User } from '../generated/prisma/client.js';
import { AccessPolicy } from './access-policy.js';
import type { AuthenticatedRequest, AuthUser } from './auth.types.js';
import { parseCookies, sessionCookieName } from './cookies.js';
import { IS_PUBLIC, MENTOR_ONLY } from './decorators.js';
import { SessionService } from './session.service.js';
import { setSessionCookie } from './session-cookie.js';
import { UsersService } from './users.service.js';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Global guard, closed by default (same rules as Scalex):
 * - state-changing methods must come from an origin in APP_ORIGINS (CSRF), public routes included;
 * - every route needs a valid session unless marked @Public();
 * - @MentorOnly() routes need a mentor, re-evaluated on every request;
 * - users removed from the allow list lose access on their next request; blocked users get a 401.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: AppConfig,
    private readonly sessions: SessionService,
    private readonly users: UsersService,
    private readonly policy: AccessPolicy,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    if (ctx.getType() !== 'http') return true;
    const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    const res = ctx.switchToHttp().getResponse<Response>();
    const targets = [ctx.getHandler(), ctx.getClass()];

    if (UNSAFE_METHODS.has(req.method) && !(req.headers.origin !== undefined && this.config.appOrigins.includes(req.headers.origin))) {
      throw AppException.forbidden(ErrorCode.ORIGIN_NOT_ALLOWED, 'Origin not allowed');
    }
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) return true;

    const user = await this.resolveUser(req, res);
    if (!user) throw AppException.unauthenticated();
    if (!(await this.policy.isAllowed(user.email))) throw AppException.forbidden(ErrorCode.EMAIL_NOT_ALLOWED, 'This account is not allowed');
    const authUser: AuthUser = { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, role: this.policy.roleOf(user) };
    req.user = authUser;
    if (this.reflector.getAllAndOverride<boolean>(MENTOR_ONLY, targets) && authUser.role !== 'mentor') {
      throw AppException.forbidden(ErrorCode.FORBIDDEN, 'Mentors only');
    }
    return true;
  }

  private async resolveUser(req: AuthenticatedRequest, res: Response): Promise<User | null> {
    const token = parseCookies(req.headers.cookie)[sessionCookieName(this.config.cookieSecure)];
    if (token) {
      const session = await this.sessions.validate(token);
      if (session) {
        const user = await this.users.findById(session.userId);
        if (user && !this.policy.isBlocked(user)) {
          req.sessionToken = token;
          if (session.renewedUntil) setSessionCookie(res, this.config.cookieSecure, token, session.renewedUntil);
          return user;
        }
      }
    }
    // Development only (never in production): act as DEV_USER_EMAIL without signing in.
    if (this.config.authDisabled && this.config.devUserEmail) return this.users.ensure(this.config.devUserEmail);
    return null;
  }
}
