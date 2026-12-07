import { vi } from 'vitest';

type Reply = { status: number; body?: unknown };
type Routes = Record<string, Reply | (() => Reply)>;

/**
 * Stubs fetch with answers by "METHOD /path" (the /api prefix and the query left out). An unknown route answers 404.
 * Returns the mock, so a test can check what was called.
 */
export function mockApi(routes: Routes) {
  const fn = vi.fn<typeof fetch>(async (input, init) => {
    const url = new URL(String(input), 'http://localhost');
    const key = `${init?.method ?? 'GET'} ${url.pathname.replace(/^\/api/, '')}`;
    const route = routes[key];
    const reply = typeof route === 'function' ? route() : (route ?? { status: 404, body: { statusCode: 404, code: 'NOT_FOUND', message: 'no route' } });
    if (reply.status === 204) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

export const NO_SESSION: Reply = { status: 401, body: { statusCode: 401, code: 'UNAUTHENTICATED', message: 'no session' } };

export const ANA = { id: 'u1', email: 'ana@example.com', name: 'Ana Maria Silva', avatarUrl: null, role: 'student' as const };

export const ALL_CONFIG = { googleConfigured: true, googleClientId: 'client-1', providers: ['microsoft', 'github', 'linkedin'] };
