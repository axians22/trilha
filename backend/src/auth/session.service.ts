import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AppConfig } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Opaque login sessions: a random token in the cookie, only its sha256 in the database (as in Scalex, ADR 0008). */
@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  private get ttlMs(): number {
    return this.config.sessionDays * DAY_MS;
  }

  async create(userId: string): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + this.ttlMs);
    await this.prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
    return { token, expiresAt };
  }

  /** The session's user id, or null when unknown/expired. Renews the expiry when less than half of the TTL is left. */
  async validate(token: string): Promise<{ userId: string; renewedUntil: Date | null } | null> {
    const session = await this.prisma.session.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!session) return null;
    const now = Date.now();
    if (session.expiresAt.getTime() <= now) {
      await this.prisma.session.deleteMany({ where: { id: session.id } });
      return null;
    }
    if (session.expiresAt.getTime() - now < this.ttlMs / 2) {
      const expiresAt = new Date(now + this.ttlMs);
      // A logout may delete the session meanwhile; then the caller is simply signed out.
      const { count } = await this.prisma.session.updateMany({ where: { id: session.id }, data: { expiresAt } });
      if (count === 0) return null;
      return { userId: session.userId, renewedUntil: expiresAt };
    }
    return { userId: session.userId, renewedUntil: null };
  }

  async revoke(token: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}
