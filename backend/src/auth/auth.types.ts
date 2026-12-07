import type { Request } from 'express';

export type Role = 'student' | 'mentor';

/** The authenticated user attached to each request by the AuthGuard. */
export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  sessionToken?: string;
}
