import { describe, expect, it } from 'vitest';
import { checkIdTokenClaims, decodeIdToken, githubIdentity, linkedinIdentity, MICROSOFT_CONSUMERS_TENANT, microsoftIdentity, OAUTH_ENDPOINTS_DEFAULT, OAuthFailure } from './providers.js';

const NOW = 1_800_000_000;
const ORG = '11111111-2222-4333-8444-555555555555';
const OID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const ms = (over: Record<string, unknown> = {}) => ({
  iss: `https://login.microsoftonline.com/${MICROSOFT_CONSUMERS_TENANT}/v2.0`, aud: 'client-1', exp: NOW + 600, iat: NOW, nonce: 'n1',
  tid: MICROSOFT_CONSUMERS_TENANT, oid: OID, email: 'Ana@Outlook.com', name: 'Ana', ...over,
});
const msExpect = { clientId: 'client-1', nonce: 'n1', issuerPrefix: 'https://login.microsoftonline.com/' };
const code = (fn: () => unknown) => {
  try {
    fn();
  } catch (err) {
    return err instanceof OAuthFailure ? `${err.code}:${err.reason}` : 'other';
  }
  return 'ok';
};

describe('Microsoft', () => {
  it('personal account: tenant+object id, e-mail lowercased', () => {
    expect(microsoftIdentity(ms(), msExpect, NOW)).toEqual({ provider: 'microsoft', subject: `${MICROSOFT_CONSUMERS_TENANT}:${OID}`, email: 'ana@outlook.com', name: 'Ana', avatarUrl: null });
  });

  it('work account: e-mail only with xms_edov (nOAuth)', () => {
    const work = { tid: ORG, iss: `https://login.microsoftonline.com/${ORG}/v2.0` };
    expect(code(() => microsoftIdentity(ms(work), msExpect, NOW))).toMatch(/^email_unverified/);
    expect(code(() => microsoftIdentity(ms({ ...work, xms_edov: false }), msExpect, NOW))).toMatch(/^email_unverified/);
    expect(microsoftIdentity(ms({ ...work, xms_edov: true }), msExpect, NOW).email).toBe('ana@outlook.com');
  });

  it('refuses a wrong issuer, audience, nonce, expired token or missing ids', () => {
    expect(code(() => microsoftIdentity(ms({ iss: `https://login.microsoftonline.com/${ORG}/v2.0` }), msExpect, NOW))).toMatch(/issuer/);
    expect(code(() => microsoftIdentity(ms({ aud: 'other' }), msExpect, NOW))).toMatch(/audience/);
    expect(code(() => microsoftIdentity(ms({ nonce: undefined }), msExpect, NOW))).toMatch(/nonce/);
    expect(code(() => microsoftIdentity(ms({ nonce: 'x' }), msExpect, NOW))).toMatch(/nonce/);
    expect(code(() => microsoftIdentity(ms({ exp: NOW - 400 }), msExpect, NOW))).toMatch(/expired/);
    expect(code(() => microsoftIdentity(ms({ iat: NOW + 400 }), msExpect, NOW))).toMatch(/future/);
    expect(code(() => microsoftIdentity(ms({ oid: 'nope' }), msExpect, NOW))).toMatch(/tid\/oid/);
    expect(code(() => microsoftIdentity(ms({ email: undefined }), msExpect, NOW))).toMatch(/^email_unverified/);
  });
});

describe('GitHub', () => {
  const user = { id: 42, login: 'ana', name: null, avatar_url: 'https://avatars.githubusercontent.com/u/42' };
  it('uses the primary verified address', () => {
    const emails = [{ email: 'old@x.com', primary: false, verified: true }, { email: 'Ana@X.com', primary: true, verified: true }];
    expect(githubIdentity(user, emails)).toEqual({ provider: 'github', subject: '42', email: 'ana@x.com', name: 'ana', avatarUrl: user.avatar_url });
  });
  it('refuses an unverified primary, a verified non-primary only, or a bad id', () => {
    expect(code(() => githubIdentity(user, [{ email: 'a@x.com', primary: true, verified: false }]))).toMatch(/^email_unverified/);
    expect(code(() => githubIdentity(user, [{ email: 'a@x.com', primary: false, verified: true }]))).toMatch(/^email_unverified/);
    expect(code(() => githubIdentity({ ...user, id: '42' }, [{ email: 'a@x.com', primary: true, verified: true }]))).toMatch(/user id/);
    expect(code(() => githubIdentity(user, { message: 'nope' }))).toMatch(/^email_unverified/);
  });
});

describe('LinkedIn', () => {
  // The issuer of LinkedIn's discovery document (https://www.linkedin.com/oauth/.well-known/openid-configuration).
  const claims = { iss: 'https://www.linkedin.com/oauth', aud: 'li-1', exp: NOW + 600, iat: NOW, sub: 'abc' };
  const liExpect = { clientId: 'li-1', nonce: 'n1', issuers: OAUTH_ENDPOINTS_DEFAULT.linkedin.issuers };
  it('verified e-mail from userinfo of the same member', () => {
    const info = { sub: 'abc', email: 'Ana@X.com', email_verified: true, name: 'Ana', picture: 'https://media.licdn.com/p' };
    expect(linkedinIdentity(claims, info, liExpect, NOW)).toEqual({ provider: 'linkedin', subject: 'abc', email: 'ana@x.com', name: 'Ana', avatarUrl: 'https://media.licdn.com/p' });
    // Nonce checked when LinkedIn sends it.
    expect(code(() => linkedinIdentity({ ...claims, nonce: 'x' }, info, liExpect, NOW))).toMatch(/nonce/);
  });
  it('accepts the issuer of the discovery document and the one of the documentation, refuses any other', () => {
    const info = { sub: 'abc', email: 'a@x.com', email_verified: true };
    expect(linkedinIdentity(claims, info, liExpect, NOW).subject).toBe('abc');
    expect(linkedinIdentity({ ...claims, iss: 'https://www.linkedin.com' }, info, liExpect, NOW).subject).toBe('abc');
    for (const iss of ['https://www.linkedin.com/oauth/', 'https://linkedin.com/oauth', 'https://www.linkedin.com.evil.test/oauth', undefined]) {
      expect(code(() => linkedinIdentity({ ...claims, iss }, info, liExpect, NOW))).toMatch(/issuer/);
    }
  });
  it('refuses unverified or missing e-mail and another member userinfo', () => {
    expect(code(() => linkedinIdentity(claims, { sub: 'abc', email: 'a@x.com', email_verified: false }, liExpect, NOW))).toMatch(/^email_unverified/);
    expect(code(() => linkedinIdentity(claims, { sub: 'abc' }, liExpect, NOW))).toMatch(/^email_unverified/);
    expect(code(() => linkedinIdentity(claims, { sub: 'zzz', email: 'a@x.com', email_verified: true }, liExpect, NOW))).toMatch(/sub/);
  });
});

const jwt = (payload: unknown) => `e30.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.sig`;

describe('ID token payload', () => {
  it('decodes the payload and refuses junk', () => {
    expect(decodeIdToken(jwt({ a: 1 }))).toEqual({ a: 1 });
    for (const bad of [undefined, 'a.b', 'a..c', jwt([1]), `e30.${Buffer.from('nope').toString('base64url')}.s`]) expect(code(() => decodeIdToken(bad))).toMatch(/^failed/);
  });
  it('accepts a single-element aud array only', () => {
    const base = { iss: 'i', exp: NOW + 10, nonce: 'n' };
    const e = { issuer: 'i', clientId: 'c', nonce: 'n', nonceRequired: true };
    expect(code(() => checkIdTokenClaims({ ...base, aud: ['c'] }, e, NOW))).toBe('ok');
    expect(code(() => checkIdTokenClaims({ ...base, aud: ['c', 'evil'] }, e, NOW))).toMatch(/audience/);
  });
});
