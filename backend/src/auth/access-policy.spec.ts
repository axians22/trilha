import { describe, expect, it } from 'vitest';
import { AppConfig, parseEnv } from '../config/env.js';
import { validTestEnv } from '../../test/env.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AccessPolicy } from './access-policy.js';

const noInvitations = { invitation: { findUnique: async () => null } } as unknown as PrismaService;
const policy = (over: Record<string, string> = {}) => new AccessPolicy(new AppConfig(parseEnv({ ...validTestEnv(), ...over })), noInvitations);

describe('AccessPolicy', () => {
  it('lets in the list and the mentors, case-insensitive', async () => {
    const p = policy();
    expect(await p.isAllowed(' Aluna@Example.com ')).toBe(true);
    expect(await p.isAllowed('stranger@example.com')).toBe(false);
    expect(await policy({ ALLOWED_EMAILS: '', MENTOR_EMAILS: 'm@example.com' }).isAllowed('m@example.com')).toBe(true);
    expect(await policy({ ALLOWED_EMAILS: '*' }).isAllowed('anyone@example.com')).toBe(true);
  });

  it('gives the mentor role and never blocks a mentor', () => {
    const p = policy();
    expect(p.roleOf({ email: 'MENTOR@example.com' })).toBe('mentor');
    expect(p.roleOf({ email: 'aluna@example.com' })).toBe('student');
    expect(p.isBlocked({ email: 'mentor@example.com', blockedAt: new Date() })).toBe(false);
    expect(p.isBlocked({ email: 'aluna@example.com', blockedAt: new Date() })).toBe(true);
  });
});
