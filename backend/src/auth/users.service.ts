import { Injectable } from '@nestjs/common';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { safeAvatarUrl } from './google-verifier.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  /** Google sign-in: creates the account or refreshes its name, photo and last login. */
  upsertOnLogin(email: string, name: string | null, avatarUrl: string | null, now = new Date()): Promise<User> {
    const photo = safeAvatarUrl(avatarUrl);
    return this.prisma.user.upsert({
      where: { email },
      create: { email, name, avatarUrl: photo, lastLoginAt: now },
      update: { lastLoginAt: now, ...(name ? { name } : {}), ...(photo ? { avatarUrl: photo } : {}) },
    });
  }

  /** Development only (AUTH_DISABLED): the dev account, created on first use. */
  ensure(email: string): Promise<User> {
    return this.prisma.user.upsert({ where: { email }, create: { email }, update: {} });
  }
}
