/** An API error carrying the stable backend code ({ statusCode, code, message }). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** Dispatched on any 401: the session is gone. The AuthProvider signs the person out of the screen. */
export const UNAUTHENTICATED_EVENT = 'trilha:unauthenticated';

/** Codes for failures that never reached the backend's error filter. */
export const CLIENT_CODES = {
  NETWORK: 'NETWORK',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  TIMEOUT: 'TIMEOUT',
  RATE_LIMITED: 'RATE_LIMITED',
  BAD_RESPONSE: 'BAD_RESPONSE',
} as const;

/** The code for an error answer without one of its own (the proxy's HTML page, an empty body). */
export function codeForStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return 'VALIDATION_FAILED';
    case 401:
      return 'UNAUTHENTICATED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 408:
    case 504:
      return CLIENT_CODES.TIMEOUT;
    case 429:
      return CLIENT_CODES.RATE_LIMITED;
    case 502:
    case 503:
      return CLIENT_CODES.SERVICE_UNAVAILABLE;
    default:
      return 'INTERNAL';
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  let body: { code?: unknown; message?: unknown } = {};
  try {
    const parsed: unknown = await res.json();
    if (parsed && typeof parsed === 'object') body = parsed;
  } catch {
    // Not JSON: the proxy's error page, or an empty body.
  }
  const code = typeof body.code === 'string' && body.code ? body.code : codeForStatus(res.status);
  const message = typeof body.message === 'string' ? body.message : `HTTP ${res.status}`;
  return new ApiError(res.status, code, message);
}

/**
 * JSON request to the same-origin API (/api, proxied by Vite in development). The cookie goes with it
 * (credentials same-origin) and the browser sends the Origin header the backend checks. A request that never got an
 * answer becomes an ApiError with code NETWORK; a 401 also tells the app the session is gone.
 */
export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const init: RequestInit = { method, credentials: 'same-origin', headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch (err) {
    throw new ApiError(0, CLIENT_CODES.NETWORK, err instanceof Error ? err.message : 'Network error');
  }
  if (!res.ok) {
    const err = await toApiError(res);
    if (res.status === 401) window.dispatchEvent(new Event(UNAUTHENTICATED_EVENT));
    throw err;
  }
  if (res.status === 204) return undefined as T;
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, CLIENT_CODES.BAD_RESPONSE, 'Response body is not JSON');
  }
}

/** The last resort, for a failure without a known cause. */
export const SYSTEM_TROUBLE = 'Algo deu errado do nosso lado. Tente de novo e, se continuar, fale com a gente.';

export const OFFLINE = 'Você está sem conexão. Verifique a internet e tente de novo.';

/** Each known code in plain Portuguese: what happened and what to do. Never the raw server message. */
const MESSAGES: Record<string, string> = {
  VALIDATION_FAILED: 'Alguns dados não são válidos. Confira e tente de novo.',
  UNAUTHENTICATED: 'Sua sessão terminou. Entre de novo para continuar.',
  FORBIDDEN: 'Você não tem acesso a isso.',
  NOT_FOUND: 'Não encontramos o que você procurou.',
  INVALID_GOOGLE_TOKEN: 'O login com o Google falhou. Tente de novo.',
  EMAIL_NOT_ALLOWED: 'Esta conta do Google não tem acesso à Trilha.',
  ACCOUNT_BLOCKED: 'Esta conta foi bloqueada.',
  GOOGLE_UNAVAILABLE: 'Não conseguimos falar com o Google para conferir seu login. Tente de novo em instantes.',
  GOOGLE_NOT_CONFIGURED: 'O login com o Google ainda não está configurado. Use outra opção de login.',
  NETWORK: 'Não conseguimos falar com o servidor da Trilha. Verifique a internet e tente de novo.',
  SERVICE_UNAVAILABLE: 'O servidor está reiniciando ou sobrecarregado. Espere um minuto e tente de novo.',
  TIMEOUT: 'O servidor demorou demais para responder. Tente de novo.',
  RATE_LIMITED: 'Muitas tentativas em pouco tempo. Espere um minuto e tente de novo.',
  BAD_RESPONSE: 'Recebemos uma resposta que não conseguimos ler. Recarregue a página e tente de novo.',
};

export function codeMessage(code: string): string {
  return Object.hasOwn(MESSAGES, code) ? MESSAGES[code] : SYSTEM_TROUBLE;
}

/** Friendly text for any failure, by its code. */
export function errorMessage(err: unknown): string {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return OFFLINE;
  if (err instanceof ApiError) return codeMessage(err.code);
  return SYSTEM_TROUBLE;
}
