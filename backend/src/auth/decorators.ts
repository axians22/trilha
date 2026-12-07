import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { AuthenticatedRequest, AuthUser } from './auth.types.js';

export const IS_PUBLIC = 'trilha:isPublic';
export const MENTOR_ONLY = 'trilha:mentorOnly';

/** Route (or controller) reachable without a session. Use sparingly. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Route (or controller) for mentors only (MENTOR_EMAILS), re-checked on every request. */
export const MentorOnly = () => SetMetadata(MENTOR_ONLY, true);

/** The user set by the AuthGuard. Only valid on non-public routes. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!req.user) throw new Error('CurrentUser used on a route without an authenticated user');
  return req.user;
});
