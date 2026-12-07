import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { codeChallenge, deriveStateKey, newAttempt, openAttempt, safeReturnTo, sealAttempt, STATE_TTL_MS, stateMatches } from './oauth-state.js';

const key = deriveStateKey(randomBytes(32));

describe('sign-in attempt cookie', () => {
  it('opens what it sealed, for the same provider only', () => {
    const a = newAttempt('https://scallex.co', '/profile?tab=1', 1_000);
    const sealed = sealAttempt(a, key, 'github');
    expect(openAttempt(sealed, key, 'github', 2_000)).toEqual(a);
    expect(openAttempt(sealed, key, 'microsoft', 2_000)).toBeNull();
    expect(openAttempt(sealed, deriveStateKey(randomBytes(32)), 'github', 2_000)).toBeNull();
  });

  it('refuses an altered, expired, empty or oversized cookie', () => {
    const a = newAttempt('https://scallex.co', '/', 1_000);
    const sealed = sealAttempt(a, key, 'linkedin');
    const flipped = `${sealed.slice(0, 20)}${sealed[20] === 'A' ? 'B' : 'A'}${sealed.slice(21)}`;
    expect(openAttempt(flipped, key, 'linkedin', 2_000)).toBeNull();
    expect(openAttempt(sealed, key, 'linkedin', 1_000 + STATE_TTL_MS)).toBeNull();
    expect(openAttempt(undefined, key, 'linkedin')).toBeNull();
    expect(openAttempt('x'.repeat(5000), key, 'linkedin')).toBeNull();
    expect(openAttempt('not base64!', key, 'linkedin')).toBeNull();
  });

  it('every attempt has fresh 256-bit values; the cookie does not show them', () => {
    const a = newAttempt('https://scallex.co', '/');
    const b = newAttempt('https://scallex.co', '/');
    expect(new Set([a.state, a.verifier, a.nonce, b.state, b.verifier, b.nonce]).size).toBe(6);
    expect(a.state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const sealed = sealAttempt(a, key, 'github');
    expect(sealed).not.toContain(a.state);
    expect(Buffer.from(sealed, 'base64url').toString('latin1')).not.toContain('scallex.co');
  });

  it('state compares exactly', () => {
    const a = newAttempt('https://scallex.co', '/');
    expect(stateMatches(a.state, a.state)).toBe(true);
    expect(stateMatches(a.state, `${a.state}x`)).toBe(false);
    expect(stateMatches(a.state, undefined)).toBe(false);
    expect(stateMatches(a.state, [a.state])).toBe(false);
  });

  it('PKCE S256 matches RFC 7636 appendix B', () => {
    expect(codeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });
});

describe('safeReturnTo', () => {
  it('keeps paths on this site and drops everything else', () => {
    expect(safeReturnTo('/profile?x=1#a')).toBe('/profile?x=1#a');
    expect(safeReturnTo('/')).toBe('/');
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', '', 'profile', '/a\nb', '/a\\b', 42, undefined, `/${'a'.repeat(600)}`]) {
      expect(safeReturnTo(bad)).toBe('/');
    }
  });
});
