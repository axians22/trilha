import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { GoogleTokenVerifier, type GoogleIdentity } from '../../src/auth/google-verifier.js';
import { AppException, ErrorCode } from '../../src/common/errors.js';
import { PrismaService } from '../../src/prisma/prisma.service.js';
import { ORIGIN } from '../env.js';

export { ORIGIN };

/** Fake Google verifier: the "credential" is `ok:<email>[:<name>]`; anything else is rejected. */
export class FakeGoogleVerifier {
  async verify(token: string): Promise<GoogleIdentity> {
    const m = /^ok:([^:]+)(?::(.*))?$/.exec(token);
    if (!m) throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN, 'Google sign-in failed', 401);
    return { email: m[1]!.toLowerCase(), name: m[2] ?? null, avatarUrl: 'https://lh3.googleusercontent.com/a/test-avatar' };
  }
}

export async function createTestApp(customize: (b: TestingModuleBuilder) => TestingModuleBuilder = (b) => b): Promise<INestApplication> {
  const builder = Test.createTestingModule({ imports: [AppModule] }).overrideProvider(GoogleTokenVerifier).useClass(FakeGoogleVerifier);
  const app = configureApp((await customize(builder).compile()).createNestApplication({ logger: false }));
  await app.init();
  return app;
}

/** Empties every table (keeps the migration history). */
export async function resetDatabase(app: INestApplication): Promise<void> {
  await app.get(PrismaService).$executeRawUnsafe('TRUNCATE TABLE "stages", "progress", "invitations", "users", "sessions", "user_identities" RESTART IDENTITY CASCADE');
}

/** Signs in through the real route and returns the Cookie header value. */
export async function loginCookie(app: INestApplication, email: string, name = 'Test User'): Promise<string> {
  const res = await request(app.getHttpServer()).post('/api/auth/google').set('Origin', ORIGIN).send({ credential: `ok:${email}:${name}` });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  return (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
}
