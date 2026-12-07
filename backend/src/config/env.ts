import type { LogLevel } from '@nestjs/common';
import { z } from 'zod';

/**
 * The Trilha environment, validated once at boot (plano-2026-12-07-trilha-login.md). Same rules as the Scalex API,
 * trimmed to what sign-in needs. An invalid environment stops the boot with one line per variable, never a value.
 */

const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'verbose'] as const;
const NEST_LOG_LEVELS: Record<(typeof LOG_LEVELS)[number], LogLevel> = { fatal: 'fatal', error: 'error', warn: 'warn', info: 'log', debug: 'debug', verbose: 'verbose' };
const DEFAULT_DEV_ORIGINS = ['http://localhost:5190'];
const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

/** ALLOWED_EMAILS=* lets in any account with a verified e-mail. */
export const ANY_ACCOUNT = '*';

const splitList = (v: string) => [...new Set(v.split(',').map((s) => s.trim()).filter(Boolean))];

function isExactOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin === value;
  } catch {
    return false;
  }
}

const booleanFlag = z
  .string()
  .trim()
  .toLowerCase()
  .refine((v) => ['true', 'false', '1', '0'].includes(v), 'must be true or false')
  .transform((v) => v === 'true' || v === '1');

const emailList = z
  .string()
  .transform((v) => splitList(v.toLowerCase()))
  .pipe(z.array(z.email('must be a comma-separated list of e-mail addresses')));

const allowedList = z
  .string()
  .transform((v) => splitList(v.toLowerCase()))
  .pipe(z.union([z.tuple([z.literal(ANY_ACCOUNT)]), z.array(z.email('must be a comma-separated list of e-mail addresses, or * alone'))]));

const originList = z
  .string()
  .transform(splitList)
  .refine((l) => l.length > 0, 'must list at least one origin')
  .refine((l) => l.every(isExactOrigin), 'must be a comma-separated list of exact origins (scheme://host[:port], no path or trailing slash)');

const clientIdVar = z.string().trim().min(8).max(200).optional();
const clientSecretVar = z.string().trim().min(8).max(500).optional();

const envObject = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production'], 'must be development, test or production'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3350),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  LOG_LEVEL: z.enum(LOG_LEVELS).default('info'),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgresql:// URL'),
  APP_ORIGINS: originList.optional(),
  COOKIE_SECURE: booleanFlag.default(false),
  ENCRYPTION_KEY: z.string().refine((v) => BASE64.test(v) && Buffer.from(v, 'base64').length === 32, 'must be base64 that decodes to exactly 32 bytes (openssl rand -base64 32)'),
  ALLOWED_EMAILS: allowedList.default([]),
  MENTOR_EMAILS: emailList.default([]),
  SESSION_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  MICROSOFT_CLIENT_ID: clientIdVar,
  MICROSOFT_CLIENT_SECRET: clientSecretVar,
  GITHUB_CLIENT_ID: clientIdVar,
  GITHUB_CLIENT_SECRET: clientSecretVar,
  LINKEDIN_CLIENT_ID: clientIdVar,
  LINKEDIN_CLIENT_SECRET: clientSecretVar,
  AUTH_DISABLED: booleanFlag.default(false),
  DEV_USER_EMAIL: z.email().transform((v) => v.toLowerCase()).optional(),
});

const envSchema = envObject
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && env.APP_ORIGINS === undefined) ctx.addIssue({ code: 'custom', path: ['APP_ORIGINS'], message: 'is required' });
    if (env.NODE_ENV === 'production' && !env.COOKIE_SECURE) ctx.addIssue({ code: 'custom', path: ['COOKIE_SECURE'], message: 'must be true in production (HTTPS)' });
    if (env.AUTH_DISABLED && env.NODE_ENV !== 'production' && env.DEV_USER_EMAIL === undefined) {
      ctx.addIssue({ code: 'custom', path: ['DEV_USER_EMAIL'], message: 'is required when AUTH_DISABLED=true' });
    }
    for (const p of ['MICROSOFT', 'GITHUB', 'LINKEDIN'] as const) {
      if ((env[`${p}_CLIENT_ID`] === undefined) !== (env[`${p}_CLIENT_SECRET`] === undefined)) {
        ctx.addIssue({ code: 'custom', path: [`${p}_CLIENT_SECRET`], message: `${p}_CLIENT_ID and ${p}_CLIENT_SECRET go together` });
      }
    }
  })
  .transform((env) => ({ ...env, APP_ORIGINS: env.APP_ORIGINS ?? [...DEFAULT_DEV_ORIGINS] }));

export type Env = z.output<typeof envSchema>;

export class EnvValidationError extends Error {
  constructor(readonly issues: { variable: string; message: string }[]) {
    super(`Invalid environment configuration:\n${issues.map((i) => `  - ${i.variable}: ${i.message}`).join('\n')}`);
    this.name = 'EnvValidationError';
  }
}

/** Blank values count as unset, so `KEY=` in .env behaves like a missing optional variable. */
export function parseEnv(raw: Record<string, unknown>): Env {
  const input: Record<string, unknown> = {};
  for (const key of Object.keys(envObject.shape)) {
    const value = raw[key];
    if (typeof value === 'string' && value.trim() !== '') input[key] = value.trim();
  }
  const result = envSchema.safeParse(input);
  if (result.success) return result.data;
  throw new EnvValidationError(
    result.error.issues.map((issue) => {
      const variable = String(issue.path[0] ?? 'environment');
      const missing = input[variable] === undefined && (issue.code === 'invalid_type' || issue.code === 'invalid_value');
      return { variable, message: missing ? 'is required' : issue.message };
    }),
  );
}

export type OAuthCredentials = { clientId: string; clientSecret: string };

/** Typed, read-only access to the validated environment. */
export class AppConfig {
  constructor(private readonly env: Env) {}

  get isProduction(): boolean {
    return this.env.NODE_ENV === 'production';
  }
  get port(): number {
    return this.env.PORT;
  }
  get host(): string {
    return this.env.HOST;
  }
  get logLevels(): LogLevel[] {
    return LOG_LEVELS.slice(0, LOG_LEVELS.indexOf(this.env.LOG_LEVEL) + 1).map((l) => NEST_LOG_LEVELS[l]);
  }
  get databaseUrl(): string {
    return this.env.DATABASE_URL;
  }
  get appOrigins(): string[] {
    return this.env.APP_ORIGINS;
  }
  get cookieSecure(): boolean {
    return this.env.COOKIE_SECURE;
  }
  get encryptionKey(): Buffer {
    return Buffer.from(this.env.ENCRYPTION_KEY, 'base64');
  }
  get allowedEmails(): string[] {
    return this.env.ALLOWED_EMAILS;
  }
  get mentorEmails(): string[] {
    return this.env.MENTOR_EMAILS;
  }
  get sessionDays(): number {
    return this.env.SESSION_DAYS;
  }
  get googleClientId(): string | undefined {
    return this.env.GOOGLE_CLIENT_ID;
  }
  /** AUTH_DISABLED is honoured only outside production. */
  get authDisabled(): boolean {
    return this.env.AUTH_DISABLED && !this.isProduction;
  }
  get devUserEmail(): string | undefined {
    return this.env.DEV_USER_EMAIL;
  }
  /** Client id and secret of a sign-in provider, or null when it is not set up. */
  oauth(provider: 'microsoft' | 'github' | 'linkedin'): OAuthCredentials | null {
    const key = provider.toUpperCase() as 'MICROSOFT' | 'GITHUB' | 'LINKEDIN';
    const clientId = this.env[`${key}_CLIENT_ID`];
    const clientSecret = this.env[`${key}_CLIENT_SECRET`];
    return clientId && clientSecret ? { clientId, clientSecret } : null;
  }
}
