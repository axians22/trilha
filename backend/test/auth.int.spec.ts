import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { OAUTH_ENDPOINTS, OAUTH_ENDPOINTS_DEFAULT } from '../src/auth/oauth/providers.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, loginCookie, ORIGIN, resetDatabase } from './helpers/app.js';

/** A fake GitHub on 127.0.0.1: token, /user and /user/emails. `emailVerified` toggles the primary address. */
let github: Server;
let githubUrl = '';
const fake = { emailVerified: true, email: 'aluna@example.com', id: 4242 };

beforeAll(async () => {
  github = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/login/oauth/access_token') return res.end(JSON.stringify({ access_token: 'gho_fake' }));
    if (req.url === '/user') return res.end(JSON.stringify({ id: fake.id, login: 'aluna', name: 'Ana Ribeiro', avatar_url: 'https://avatars.githubusercontent.com/u/4242' }));
    if (req.url === '/user/emails') return res.end(JSON.stringify([{ email: fake.email, primary: true, verified: fake.emailVerified }]));
    res.statusCode = 404;
    res.end('{}');
  });
  await new Promise<void>((r) => github.listen(0, '127.0.0.1', r));
  githubUrl = `http://127.0.0.1:${(github.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((r) => github.close(() => r())));

describe('sign-in (Google, sessions, guard)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());
  beforeEach(() => resetDatabase(app));

  it('lists the configured options', async () => {
    const res = await request(app.getHttpServer()).get('/api/auth/config').expect(200);
    expect(res.body).toEqual({ googleConfigured: true, googleClientId: 'test-client-id.apps.googleusercontent.com', providers: ['github'] });
  });

  it('a Google sign-in creates the account and a session; /me answers with the role', async () => {
    const cookie = await loginCookie(app, 'aluna@example.com', 'Ana Ribeiro');
    expect(cookie).toMatch(/^trilha_session=/);
    const me = await request(app.getHttpServer()).get('/api/me').set('Cookie', cookie).expect(200);
    expect(me.body).toMatchObject({ email: 'aluna@example.com', name: 'Ana Ribeiro', role: 'student' });
    const mentor = await loginCookie(app, 'mentor@example.com');
    expect((await request(app.getHttpServer()).get('/api/me').set('Cookie', mentor)).body.role).toBe('mentor');
  });

  it('only the sha256 of the token is stored', async () => {
    const cookie = await loginCookie(app, 'aluna@example.com');
    const token = cookie.split('=')[1]!;
    const rows = await app.get(PrismaService).session.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.tokenHash).not.toContain(token);
  });

  it('refuses /me without a session, a bad token and an e-mail off the list', async () => {
    expect((await request(app.getHttpServer()).get('/api/me')).body.code).toBe('UNAUTHENTICATED');
    expect((await request(app.getHttpServer()).get('/api/me').set('Cookie', 'trilha_session=nope')).status).toBe(401);
    const off = await request(app.getHttpServer()).post('/api/auth/google').set('Origin', ORIGIN).send({ credential: 'ok:stranger@example.com' });
    expect(off.status).toBe(403);
    expect(off.body.code).toBe('EMAIL_NOT_ALLOWED');
    const bad = await request(app.getHttpServer()).post('/api/auth/google').set('Origin', ORIGIN).send({ credential: 'garbage-token' });
    expect(bad.body.code).toBe('INVALID_GOOGLE_TOKEN');
  });

  it('refuses a POST without an allowed Origin (CSRF)', async () => {
    const none = await request(app.getHttpServer()).post('/api/auth/google').send({ credential: 'ok:aluna@example.com' });
    expect(none.status).toBe(403);
    expect(none.body.code).toBe('ORIGIN_NOT_ALLOWED');
    const other = await request(app.getHttpServer()).post('/api/auth/logout').set('Origin', 'https://evil.example');
    expect(other.status).toBe(403);
  });

  it('a blocked account can neither sign in nor keep its session', async () => {
    const cookie = await loginCookie(app, 'bloqueada@example.com');
    await app.get(PrismaService).user.update({ where: { email: 'bloqueada@example.com' }, data: { blockedAt: new Date() } });
    expect((await request(app.getHttpServer()).get('/api/me').set('Cookie', cookie)).status).toBe(401);
    const again = await request(app.getHttpServer()).post('/api/auth/google').set('Origin', ORIGIN).send({ credential: 'ok:bloqueada@example.com' });
    expect(again.body.code).toBe('ACCOUNT_BLOCKED');
  });

  it('logout revokes the session and clears the cookie', async () => {
    const cookie = await loginCookie(app, 'aluna@example.com');
    const out = await request(app.getHttpServer()).post('/api/auth/logout').set('Origin', ORIGIN).set('Cookie', cookie).expect(204);
    expect(String(out.headers['set-cookie'])).toMatch(/trilha_session=;/);
    expect((await request(app.getHttpServer()).get('/api/me').set('Cookie', cookie)).status).toBe(401);
  });

  it('health answers ok with the database up', async () => {
    const res = await request(app.getHttpServer()).get('/api/health');
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('sign-in with GitHub (fake provider)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const endpoints = { ...OAUTH_ENDPOINTS_DEFAULT, github: { authorize: 'https://github.com/login/oauth/authorize', token: `${githubUrl}/login/oauth/access_token`, api: githubUrl } };
    app = await createTestApp((b) => b.overrideProvider(OAUTH_ENDPOINTS).useValue(endpoints));
  });
  afterAll(() => app.close());
  beforeEach(async () => {
    await resetDatabase(app);
    fake.emailVerified = true;
  });

  /** /start, then the callback with the state the API put in the authorize URL and the attempt cookie. */
  async function roundTrip(returnTo = '/inicio') {
    const start = await request(app.getHttpServer()).get(`/api/auth/github/start?returnTo=${encodeURIComponent(returnTo)}`).set('Host', 'localhost:5190').expect(302);
    const authorize = new URL(start.headers.location as string);
    expect(authorize.origin + authorize.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(authorize.searchParams.get('redirect_uri')).toBe(`${ORIGIN}/api/auth/github/callback`);
    expect(authorize.searchParams.get('code_challenge_method')).toBe('S256');
    const attempt = (start.headers['set-cookie'] as unknown as string[])[0]!.split(';')[0]!;
    expect(attempt).toMatch(/^trilha_oauth=/);
    return { attempt, state: authorize.searchParams.get('state')! };
  }

  it('signs in, links the identity to the account with the same e-mail and goes back to the page asked for', async () => {
    await loginCookie(app, 'aluna@example.com', 'Ana');
    const { attempt, state } = await roundTrip('/inicio');
    const cb = await request(app.getHttpServer()).get(`/api/auth/github/callback?code=abc&state=${state}`).set('Cookie', attempt).expect(303);
    expect(cb.headers.location).toBe(`${ORIGIN}/inicio`);
    const session = (cb.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('trilha_session='))!.split(';')[0]!;
    expect((await request(app.getHttpServer()).get('/api/me').set('Cookie', session)).body.email).toBe('aluna@example.com');
    const prisma = app.get(PrismaService);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.userIdentity.findMany()).toMatchObject([{ provider: 'github', subject: '4242' }]);
  });

  it('refuses a wrong state, a missing cookie and an unverified e-mail', async () => {
    const { attempt } = await roundTrip();
    const wrong = await request(app.getHttpServer()).get('/api/auth/github/callback?code=abc&state=forged').set('Cookie', attempt);
    expect(wrong.headers.location).toBe(`${ORIGIN}/?signin_error=expired&provider=github`);
    const { state } = await roundTrip();
    const noCookie = await request(app.getHttpServer()).get(`/api/auth/github/callback?code=abc&state=${state}`);
    expect(noCookie.headers.location).toContain('signin_error=expired');
    fake.emailVerified = false;
    const again = await roundTrip();
    const unverified = await request(app.getHttpServer()).get(`/api/auth/github/callback?code=abc&state=${again.state}`).set('Cookie', again.attempt);
    expect(unverified.headers.location).toContain('signin_error=email_unverified');
    expect(await app.get(PrismaService).session.count()).toBe(0);
  });

  it('never redirects off the site and refuses an unknown provider', async () => {
    const { attempt, state } = await roundTrip('//evil.example/x');
    const cb = await request(app.getHttpServer()).get(`/api/auth/github/callback?code=abc&state=${state}`).set('Cookie', attempt);
    expect(cb.headers.location).toBe(`${ORIGIN}/`);
    await request(app.getHttpServer()).get('/api/auth/facebook/start').expect(404);
    const notConfigured = await request(app.getHttpServer()).get('/api/auth/linkedin/start');
    expect(notConfigured.headers.location).toBe(`${ORIGIN}/?signin_error=not_configured&provider=linkedin`);
  });
});
