import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetch.ts';
import { ConvitesPage } from './ConvitesPage.tsx';

it('invites several e-mails at once and removes one after confirming', async () => {
  const fetchMock = mockApi({
    'GET /invitations': { status: 200, body: { items: [{ email: 'ana@example.com' }], total: 1 } },
    'POST /invitations': { status: 200, body: { added: 2 } },
    'DELETE /invitations/ana%40example.com': { status: 204 },
  });
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(
    <MemoryRouter>
      <ConvitesPage />
    </MemoryRouter>,
  );
  await userEvent.type(await screen.findByLabelText('E-mails para convidar'), 'a@example.com, b@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Convidar' }));
  expect(await screen.findByText(/Convite salvo/)).toBeInTheDocument();
  const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
  expect(JSON.parse(String(post?.[1]?.body))).toEqual({ emails: ['a@example.com', 'b@example.com'] });

  await userEvent.click(await screen.findByRole('button', { name: 'Remover ana@example.com' }));
  expect(await screen.findByText('O convite de ana@example.com foi removido.')).toBeInTheDocument();
});
