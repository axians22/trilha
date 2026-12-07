import { Injectable } from '@nestjs/common';
import { ANY_ACCOUNT, AppConfig } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Role } from './auth.types.js';

/** Who may sign in (invitations, ALLOWED_EMAILS, mentors) and who is a mentor (MENTOR_EMAILS). */
@Injectable()
export class AccessPolicy {
  constructor(
    private readonly config: AppConfig,
    private readonly prisma: PrismaService,
  ) {}

  static normalize(email: string): string {
    return email.trim().toLowerCase();
  }

  isMentor(email: string): boolean {
    return this.config.mentorEmails.includes(AccessPolicy.normalize(email));
  }

  roleOf(user: { email: string }): Role {
    return this.isMentor(user.email) ? 'mentor' : 'student';
  }

  /** Blocked accounts can't sign in. Mentors are never treated as blocked, so nobody can lock them out. */
  isBlocked(user: { email: string; blockedAt: Date | null }): boolean {
    return user.blockedAt !== null && !this.isMentor(user.email);
  }

  async isAllowed(email: string): Promise<boolean> {
    const e = AccessPolicy.normalize(email);
    const allowed = this.config.allowedEmails;
    if (allowed.includes(ANY_ACCOUNT) || allowed.includes(e) || this.isMentor(e)) return true;
    return (await this.prisma.invitation.findUnique({ where: { email: e } })) !== null;
  }
}
