import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';
import { AuthProvider } from './auth/AuthContext.tsx';
import { ALL_CONFIG, ANA, mockApi, NO_SESSION } from './test/fetch.ts';

function Where() {
  const { pathname, search } = useLocation();
  return <div data-testid="where">{pathname + search}</div>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
        <Where />
      </AuthProvider>
    </MemoryRouter>,
  );
}

const where = () => screen.getByTestId('where').textContent;

describe('App routes', () => {
  it('shows the presentation and the sign-in on "/" to a visitor', async () => {
    mockApi({ 'GET /me': NO_SESSION, 'GET /auth/config': { status: 200, body: ALL_CONFIG } });
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: /Chegue pronto/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Continuar com GitHub' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'As etapas da Trilha' })).getAllByRole('listitem')).toHaveLength(8);
    // Every stage is open from the start: nothing on the page says one unlocks the next.
    expect(screen.getByText(/Todas as etapas ficam abertas desde o primeiro dia/)).toBeInTheDocument();
    expect(screen.queryByText(/quando a anterior termina/)).not.toBeInTheDocument();
  });

  it('shows a signin_error as an alert and takes it out of the address', async () => {
    mockApi({ 'GET /me': NO_SESSION, 'GET /auth/config': { status: 200, body: ALL_CONFIG } });
    renderAt('/?signin_error=not_allowed&provider=github&utm=x');
    expect(await screen.findByRole('alert')).toHaveTextContent('Esta conta GitHub não tem acesso à Trilha.');
    await waitFor(() => expect(where()).toBe('/?utm=x'));
    // Still shown after the address is clean.
    expect(screen.getByRole('alert')).toHaveTextContent('Esta conta GitHub não tem acesso à Trilha.');
  });

  it('sends a visitor of /inicio back to "/"', async () => {
    mockApi({ 'GET /me': NO_SESSION, 'GET /auth/config': { status: 200, body: ALL_CONFIG } });
    renderAt('/inicio');
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(where()).toBe('/');
  });

  it('sends a signed-in visitor of "/" to /inicio', async () => {
    mockApi({ 'GET /me': { status: 200, body: ANA } });
    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeInTheDocument();
    expect(where()).toBe('/inicio');
  });

  it('greets the student on /inicio with the role and signs out with Sair', async () => {
    const fetch = mockApi({
      'GET /me': { status: 200, body: ANA },
      'POST /auth/logout': { status: 204 },
      'GET /trail': { status: 200, body: { stages: [] } },
      'GET /auth/config': { status: 200, body: ALL_CONFIG },
    });
    renderAt('/inicio');
    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Ana' })).toBeInTheDocument();
    expect(screen.getByText('Aluno')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Conta de Ana' }));
    expect(screen.getByRole('menuitem', { name: 'Ver perfil' })).toHaveAttribute('href', '/perfil');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(where()).toBe('/');
    const logout = fetch.mock.calls.find(([url, init]) => String(url) === '/api/auth/logout' && init?.method === 'POST');
    expect(logout?.[1]?.credentials).toBe('same-origin');
    // Signing out is not an expired session.
    expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
  });

  it('labels a mentor and links to the class', async () => {
    mockApi({ 'GET /me': { status: 200, body: { ...ANA, role: 'mentor', name: 'Bruno Lima' } } });
    renderAt('/inicio');
    expect(await screen.findByRole('heading', { name: 'Olá, Bruno' })).toBeInTheDocument();
    expect(screen.getByText('Mentor')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Acompanhar a turma' })).toBeInTheDocument();
  });

  it('stays signed in and says why when Sair cannot reach the server', async () => {
    mockApi({ 'GET /me': { status: 200, body: ANA }, 'GET /trail': { status: 200, body: { stages: [] } }, 'POST /auth/logout': { status: 503 } });
    renderAt('/inicio');
    await userEvent.click(await screen.findByRole('button', { name: 'Conta de Ana' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível sair/);
    expect(where()).toBe('/inicio');
    expect(screen.getByRole('menuitem', { name: 'Sair' })).toBeEnabled();
  });

  it('shows the profile of the signed-in person on /perfil', async () => {
    mockApi({ 'GET /me': { status: 200, body: ANA } });
    renderAt('/perfil');
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByText(ANA.email).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Aluno').length).toBeGreaterThan(0);
  });

  it('says the session ended when a request comes back 401 while signed in', async () => {
    let signedIn = true;
    mockApi({ 'GET /me': () => (signedIn ? { status: 200, body: ANA } : NO_SESSION), 'GET /auth/config': { status: 200, body: ALL_CONFIG } });
    renderAt('/inicio');
    await screen.findByRole('heading', { name: 'Olá, Ana' });
    signedIn = false;
    window.dispatchEvent(new Event('trilha:unauthenticated'));
    expect(await screen.findByText('Sua sessão terminou. Entre de novo para continuar.')).toBeInTheDocument();
    expect(where()).toBe('/');
  });
});
