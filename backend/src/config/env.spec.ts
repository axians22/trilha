import { readFileSync } from 'node:fs';
import { parseEnv as parseEnvFile } from 'node:util';
import { describe, expect, it } from 'vitest';
import { validTestEnv } from '../../test/env.js';
import { AppConfig, EnvValidationError, parseEnv } from './env.js';

describe('parseEnv', () => {
  it('accepts the test environment and reads the providers', () => {
    const config = new AppConfig(parseEnv(validTestEnv()));
    expect(config.oauth('github')).toEqual({ clientId: 'github-test-client', clientSecret: 'github-test-secret' });
    expect(config.oauth('microsoft')).toBeNull();
    expect(config.sessionDays).toBe(30);
  });

  it('names the bad variables without echoing values', () => {
    let text = '';
    try {
      parseEnv({ ...validTestEnv(), ENCRYPTION_KEY: 'short-secret-value', APP_ORIGINS: 'http://x.com/', GITHUB_CLIENT_SECRET: '' });
    } catch (err) {
      text = err instanceof EnvValidationError ? err.message : '';
    }
    expect(text).toContain('ENCRYPTION_KEY');
    expect(text).toContain('APP_ORIGINS');
    expect(text).toContain('GITHUB_CLIENT_SECRET');
    expect(text).not.toContain('short-secret-value');
  });

  it('.env.example runs locally without login, as a mentor, once dev.sh fills the key', () => {
    const example = parseEnvFile(readFileSync(new URL('../../.env.example', import.meta.url), 'utf8'));
    const config = new AppConfig(parseEnv({ ...example, ENCRYPTION_KEY: Buffer.alloc(32, 1).toString('base64') }));
    expect(config.authDisabled).toBe(true);
    expect(config.mentorEmails).toContain(config.devUserEmail);
  });

  it('production needs HTTPS cookies and explicit origins; AUTH_DISABLED is ignored there', () => {
    expect(() => parseEnv({ ...validTestEnv(), NODE_ENV: 'production', APP_ORIGINS: '' })).toThrow(/APP_ORIGINS[\s\S]*COOKIE_SECURE|COOKIE_SECURE[\s\S]*APP_ORIGINS/);
    const prod = new AppConfig(parseEnv({ ...validTestEnv(), NODE_ENV: 'production', COOKIE_SECURE: 'true', AUTH_DISABLED: 'true', DEV_USER_EMAIL: 'a@b.co' }));
    expect(prod.authDisabled).toBe(false);
  });
});
