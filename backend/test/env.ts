/** A complete, valid environment for the test suite (no real secrets). */
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://trilha:trilha-dev@127.0.0.1:5435/trilha_test';
export const ORIGIN = 'http://localhost:5190';

export function validTestEnv(): Record<string, string> {
  return {
    NODE_ENV: 'test',
    LOG_LEVEL: 'error',
    DATABASE_URL: TEST_DATABASE_URL,
    APP_ORIGINS: ORIGIN,
    COOKIE_SECURE: 'false',
    ENCRYPTION_KEY: Buffer.alloc(32, 9).toString('base64'),
    ALLOWED_EMAILS: 'aluna@example.com,mentor@example.com,bloqueada@example.com',
    MENTOR_EMAILS: 'mentor@example.com',
    SESSION_DAYS: '30',
    GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com',
    GITHUB_CLIENT_ID: 'github-test-client',
    GITHUB_CLIENT_SECRET: 'github-test-secret',
    AUTH_DISABLED: 'false',
  };
}

export function applyTestEnv(): void {
  for (const key of ['MICROSOFT_CLIENT_ID', 'MICROSOFT_CLIENT_SECRET', 'LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET', 'DEV_USER_EMAIL']) delete process.env[key];
  Object.assign(process.env, validTestEnv());
}
