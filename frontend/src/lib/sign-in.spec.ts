import { describe, expect, it } from 'vitest';
import { firstName, providerStartUrl, readSignInFailure, signInFailureMessage, withoutSignInFailure } from './sign-in.ts';

describe('sign-in helpers', () => {
  it('builds the provider start URL with an encoded returnTo', () => {
    expect(providerStartUrl('github', '/inicio')).toBe('/api/auth/github/start?returnTo=%2Finicio');
  });

  it('reads the failure and drops an unknown provider', () => {
    expect(readSignInFailure('?signin_error=cancelled&provider=github')).toEqual({ code: 'cancelled', provider: 'github' });
    expect(readSignInFailure('?signin_error=failed&provider=evil')).toEqual({ code: 'failed', provider: null });
    expect(readSignInFailure('?x=1')).toBeNull();
  });

  it('removes only the failure parameters', () => {
    expect(withoutSignInFailure('?signin_error=expired&provider=linkedin&x=1')).toBe('?x=1');
    expect(withoutSignInFailure('?signin_error=expired&provider=linkedin')).toBe('');
  });

  it.each([
    ['cancelled', 'github', 'O login foi cancelado.'],
    ['expired', 'github', 'O login demorou demais ou foi aberto em outra aba. Tente de novo.'],
    ['not_allowed', 'linkedin', 'Esta conta LinkedIn não tem acesso à Trilha.'],
    ['blocked', 'github', 'Esta conta foi bloqueada.'],
    ['unavailable', 'microsoft', 'Não conseguimos falar com a Microsoft. Tente de novo em instantes.'],
    ['not_configured', 'github', 'O login com o GitHub não está disponível agora. Use outra opção de login.'],
    ['failed', null, 'O login com esta opção não terminou. Tente de novo.'],
    ['something-new', 'github', 'O login com o GitHub não terminou. Tente de novo.'],
  ] as const)('says %s in plain words', (code, provider, text) => {
    expect(signInFailureMessage({ code, provider })).toBe(text);
  });

  it('explains an unverified e-mail per provider', () => {
    expect(signInFailureMessage({ code: 'email_unverified', provider: 'microsoft' })).toMatch(/conta pessoal da Microsoft/);
    expect(signInFailureMessage({ code: 'email_unverified', provider: 'github' })).toMatch(/Sua conta GitHub não informou/);
  });

  it('takes the first name, or the e-mail before the @', () => {
    expect(firstName('Ana Maria Silva', 'ana@example.com')).toBe('Ana');
    expect(firstName(null, 'joao@example.com')).toBe('joao');
    expect(firstName('  ', 'joao@example.com')).toBe('joao');
  });
});
