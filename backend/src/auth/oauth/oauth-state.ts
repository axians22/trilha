import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { z } from 'zod';
import type { OAuthProviderId } from './providers.js';

/**
 * The short-lived cookie that carries one sign-in attempt from /start to /callback (plano-2026-11-08-login-social.md):
 * state, PKCE verifier, nonce, the app origin and the page to return to. Sealed with AES-256-GCM under a key derived
 * from ENCRYPTION_KEY for this purpose only, with the provider as associated data: the browser can neither read nor
 * change it, and a cookie made for one provider never opens on another provider's callback.
 */

export const STATE_TTL_MS = 10 * 60_000;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const RANDOM_BYTES = 32;
const MAX_COOKIE_CHARS = 2048;
const MAX_RETURN_TO = 512;

export interface OAuthAttempt {
  state: string;
  verifier: string;
  nonce: string;
  origin: string;
  returnTo: string;
  expiresAt: number;
}

const attemptSchema = z.strictObject({
  state: z.string().length(43),
  verifier: z.string().length(43),
  nonce: z.string().length(43),
  origin: z.string().max(200),
  returnTo: z.string().max(MAX_RETURN_TO),
  expiresAt: z.number().int(),
});

export function oauthCookieName(secure: boolean): string {
  return secure ? '__Host-trilha_oauth' : 'trilha_oauth';
}

/** A dedicated key: the encryption key is never used directly for two purposes. */
export function deriveStateKey(encryptionKey: Buffer): Buffer {
  return Buffer.from(hkdfSync('sha256', encryptionKey, Buffer.alloc(0), 'trilha/oauth-state/v1', 32));
}

const random = () => randomBytes(RANDOM_BYTES).toString('base64url');

/** PKCE S256: base64url(SHA-256(verifier)). */
export function codeChallenge(verifier: string): string {
  return createHash('sha256').update(verifier, 'ascii').digest('base64url');
}

/** Only a path on this site: "/" then anything but "/" or "\" (no "//evil.example"), no control characters. */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || value.length > MAX_RETURN_TO) return '/';
  if (!/^\/(?![/\\])/.test(value) || value.includes('\\') || [...value].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f)) return '/';
  return value;
}

export function newAttempt(origin: string, returnTo: unknown, now = Date.now()): OAuthAttempt {
  return { state: random(), verifier: random(), nonce: random(), origin, returnTo: safeReturnTo(returnTo), expiresAt: now + STATE_TTL_MS };
}

export function sealAttempt(attempt: OAuthAttempt, key: Buffer, provider: OAuthProviderId): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', key, iv, { authTagLength: TAG_BYTES });
  cipher.setAAD(Buffer.from(`oauth-state:${provider}`, 'utf8'));
  const body = Buffer.concat([cipher.update(JSON.stringify(attempt), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

/** The attempt, or null when the cookie is missing, altered, made for another provider or expired. */
export function openAttempt(sealed: string | undefined, key: Buffer, provider: OAuthProviderId, now = Date.now()): OAuthAttempt | null {
  if (!sealed || sealed.length > MAX_COOKIE_CHARS || !/^[A-Za-z0-9_-]+$/.test(sealed)) return null;
  const raw = Buffer.from(sealed, 'base64url');
  if (raw.length <= IV_BYTES + TAG_BYTES) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, IV_BYTES), { authTagLength: TAG_BYTES });
    decipher.setAAD(Buffer.from(`oauth-state:${provider}`, 'utf8'));
    decipher.setAuthTag(raw.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const json = Buffer.concat([decipher.update(raw.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString('utf8');
    const parsed = attemptSchema.safeParse(JSON.parse(json));
    if (!parsed.success || parsed.data.expiresAt <= now) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

/** Constant-time comparison of the state sent back by the provider with the one sealed in the cookie. */
export function stateMatches(expected: string, received: unknown): boolean {
  if (typeof received !== 'string') return false;
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(received).digest();
  return timingSafeEqual(a, b);
}

export function setAttemptCookie(res: Response, secure: boolean, sealed: string): void {
  // Lax: the cookie must come back on the top-level GET from the provider's page.
  res.cookie(oauthCookieName(secure), sealed, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: STATE_TTL_MS });
}

export function clearAttemptCookie(res: Response, secure: boolean): void {
  res.clearCookie(oauthCookieName(secure), { httpOnly: true, secure, sameSite: 'lax', path: '/' });
}
