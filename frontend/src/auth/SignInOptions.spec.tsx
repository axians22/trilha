import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, NO_SESSION } from '../test/fetch.ts';
import { AuthProvider } from './AuthContext.tsx';
import { SignInOptions } from './SignInOptions.tsx';

function renderOptions(config: unknown) {
  mockApi({ 'GET /me': NO_SESSION, 'GET /auth/config': { status: 200, body: config } });
  return render(
    <AuthProvider>
      <SignInOptions returnTo="/inicio" onSignedIn={() => {}} />
    </AuthProvider>,
  );
}

describe('SignInOptions', () => {
  it('shows Google and one button per configured provider, in order', async () => {
    renderOptions({ googleConfigured: true, googleClientId: 'client-1', providers: ['linkedin', 'microsoft', 'github'] });
    expect(await screen.findByTestId('google-button')).toBeInTheDocument();
    const names = screen.getAllByRole('button').map((b) => b.textContent);
    expect(names).toEqual(['Continuar com Microsoft', 'Continuar com GitHub', 'Continuar com LinkedIn']);
  });

  it('shows only Google when no other provider is configured', async () => {
    renderOptions({ googleConfigured: true, googleClientId: 'client-1', providers: [] });
    expect(await screen.findByTestId('google-button')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows only the providers when Google is not configured', async () => {
    renderOptions({ googleConfigured: false, googleClientId: null, providers: ['github'] });
    expect(await screen.findByRole('button', { name: 'Continuar com GitHub' })).toBeInTheDocument();
    expect(screen.queryByTestId('google-button')).not.toBeInTheDocument();
  });

  it('says so when nothing is configured', async () => {
    renderOptions({ googleConfigured: false, googleClientId: null, providers: [] });
    expect(await screen.findByText(/login ainda não está disponível/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows an error when the config cannot be loaded', async () => {
    mockApi({ 'GET /me': NO_SESSION, 'GET /auth/config': { status: 503, body: { statusCode: 503, code: 'SERVICE_UNAVAILABLE', message: 'x' } } });
    render(
      <AuthProvider>
        <SignInOptions returnTo="/inicio" onSignedIn={() => {}} />
      </AuthProvider>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor está reiniciando/);
  });
});
