import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, loginCookie, ORIGIN, resetDatabase } from './helpers/app.js';

describe('trail tracking', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());
  beforeEach(() => resetDatabase(app));

  const get = (cookie: string, path: string) => request(app.getHttpServer()).get(`/api${path}`).set('Cookie', cookie);
  const put = (cookie: string, path: string, body: object) => request(app.getHttpServer()).put(`/api${path}`).set('Origin', ORIGIN).set('Cookie', cookie).send(body);

  it('a stage is done with homework and attendance; the HR one with homework only', async () => {
    const mentor = await loginCookie(app, 'mentor@example.com');
    const student = await loginCookie(app, 'aluna@example.com');
    expect((await put(mentor, '/stages/1', { meetingAt: '2027-01-10T22:00:00.000Z', task: 'Currículo', callUrl: '' })).status).toBe(204);
    expect((await put(student, '/trail/0/submission', { text: 'feito' })).status).toBe(204);
    expect((await put(student, '/trail/1/submission', { text: 'https://example.com/cv' })).status).toBe(204);

    let stages = (await get(student, '/trail')).body.stages;
    expect(stages).toHaveLength(8);
    expect(stages[2]).toMatchObject({ task: 'Currículo', meetingAt: '2027-01-10T22:00:00.000Z', done: false });
    expect(stages[1].done).toBe(true);

    const list = (await get(mentor, '/students')).body;
    expect(list).toMatchObject({ total: 1, items: [{ email: 'aluna@example.com', done: 1 }] });
    const id = list.items[0].id;
    expect((await put(mentor, `/students/${id}/stages/1/attendance`, { attended: true })).status).toBe(204);
    stages = (await get(mentor, `/students/${id}`)).body.stages;
    expect(stages[2]).toMatchObject({ attended: true, submission: 'https://example.com/cv', done: true });

    await put(student, '/trail/2/work', { checks: [0, 1], quiz: [] });
    await put(mentor, `/students/${id}/stages/1/review`, { scores: [4, 3, 2, 1, 4, 3], feedback: 'Bom' });
    stages = (await get(student, '/trail')).body.stages;
    expect(stages[2]).toMatchObject({ scores: [4, 3, 2, 1, 4, 3], feedback: 'Bom' });
    expect(stages[3]).toMatchObject({ checks: [0, 1], delivered: false });
  });

  it('the résumé stage comes first and is done with the delivery', async () => {
    const student = await loginCookie(app, 'aluna@example.com');
    expect((await put(student, '/trail/-1/submission', { text: 'https://example.com/cv' })).status).toBe(204);
    expect((await get(student, '/trail')).body.stages[0]).toMatchObject({ number: -1, done: true });
  });

  it('keeps students apart and out of the mentor routes', async () => {
    const one = await loginCookie(app, 'aluna@example.com');
    const two = await loginCookie(app, 'bloqueada@example.com');
    await put(one, '/trail/2/submission', { text: 'só minha' });
    expect((await get(two, '/trail')).body.stages[3].submission).toBeNull();
    const id = (await get(one, '/me')).body.id;
    expect((await get(two, '/students')).status).toBe(403);
    expect((await get(two, `/students/${id}`)).status).toBe(403);
    expect((await put(two, `/students/${id}/stages/1/attendance`, { attended: true })).status).toBe(403);
    expect((await put(two, '/stages/1', { meetingAt: null, task: 'x', callUrl: '' })).status).toBe(403);
    expect((await put(two, `/students/${id}/stages/1/review`, { scores: [], feedback: 'x' })).status).toBe(403);
  });

  it('validates the input', async () => {
    const mentor = await loginCookie(app, 'mentor@example.com');
    const student = await loginCookie(app, 'aluna@example.com');
    expect((await put(student, '/trail/7/submission', { text: 'x' })).status).toBe(400);
    expect((await put(student, '/trail/1/work', { checks: [99], quiz: [] })).status).toBe(400);
    expect((await put(mentor, '/stages/1', { meetingAt: null, task: '', callUrl: 'javascript:alert(1)' })).status).toBe(400);
    expect((await put(mentor, '/stages/1', { meetingAt: 'amanhã', task: '', callUrl: '' })).status).toBe(400);
    expect((await get(mentor, '/students/00000000-0000-4000-8000-000000000000')).status).toBe(404);
  });
});
