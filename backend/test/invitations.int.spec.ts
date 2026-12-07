import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, loginCookie, ORIGIN, resetDatabase } from './helpers/app.js';

describe('invitations', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());
  beforeEach(() => resetDatabase(app));

  const http = () => request(app.getHttpServer());
  const signIn = (email: string) => http().post('/api/auth/google').set('Origin', ORIGIN).send({ credential: `ok:${email}` });
  const invite = (cookie: string, emails: string[]) => http().post('/api/invitations').set('Origin', ORIGIN).set('Cookie', cookie).send({ emails });

  it('only mentors reach them', async () => {
    expect((await http().get('/api/invitations')).status).toBe(401);
    const student = await loginCookie(app, 'aluna@example.com');
    await http().get('/api/invitations').set('Cookie', student).expect(403);
    await invite(student, ['x@example.com']).expect(403);
    await http().delete('/api/invitations/x@example.com').set('Origin', ORIGIN).set('Cookie', student).expect(403);
  });

  it('an invited e-mail gets in, and loses the access when removed', async () => {
    const mentor = await loginCookie(app, 'mentor@example.com');
    await signIn('nova@example.com').expect(403);
    expect((await invite(mentor, [' Nova@Example.com ', 'nova@example.com'])).body).toEqual({ added: 1 });
    const cookie = await loginCookie(app, 'nova@example.com');
    await http().get('/api/me').set('Cookie', cookie).expect(200);
    await http().delete('/api/invitations/nova@example.com').set('Origin', ORIGIN).set('Cookie', mentor).expect(204);
    await http().get('/api/me').set('Cookie', cookie).expect(403);
    await signIn('nova@example.com').expect(403);
  });

  it('validates the e-mails and pages the list', async () => {
    const mentor = await loginCookie(app, 'mentor@example.com');
    await invite(mentor, ['nope']).expect(400);
    await invite(mentor, []).expect(400);
    await invite(mentor, ['a@example.com', 'b@example.com', 'c@example.com']).expect(200);
    const res = await http().get('/api/invitations?page=2&pageSize=2').set('Cookie', mentor).expect(200);
    expect(res.body).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(res.body.items).toHaveLength(1);
  });
});
