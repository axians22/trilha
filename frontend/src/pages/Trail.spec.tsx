import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it } from 'vitest';
import { StudentTrail } from '../components/StudentTrail.tsx';
import { mockApi } from '../test/fetch.ts';
import { AlunoPage } from './AlunoPage.tsx';

const stage = { number: 1, meetingAt: null, task: 'Currículo', attended: false, submission: null, done: false };

it('the student hands in the homework', async () => {
  const fetch = mockApi({ 'GET /trail': { status: 200, body: { stages: [stage] } }, 'PUT /trail/1/submission': { status: 204 } });
  render(<StudentTrail />);
  const card = await screen.findByRole('region', { name: 'Diagnóstico' });
  await userEvent.type(within(card).getByLabelText('Sua entrega (texto ou link)'), 'pronto');
  await userEvent.click(within(card).getByRole('button', { name: 'Entregar' }));
  expect(await within(card).findByText('Entrega salva.')).toBeInTheDocument();
  const put = fetch.mock.calls.find(([, init]) => init?.method === 'PUT');
  expect(JSON.parse(String(put?.[1]?.body))).toEqual({ text: 'pronto' });
});

it('the mentor marks the attendance', async () => {
  const fetch = mockApi({
    'GET /students/u1': { status: 200, body: { name: 'Ana', email: 'ana@example.com', stages: [stage] } },
    'PUT /students/u1/stages/1/attendance': { status: 204 },
  });
  render(
    <MemoryRouter initialEntries={['/turma/u1']}>
      <Routes>
        <Route path="/turma/:id" element={<AlunoPage />} />
      </Routes>
    </MemoryRouter>,
  );
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Presente no encontro' }));
  const put = fetch.mock.calls.find(([, init]) => init?.method === 'PUT');
  expect(JSON.parse(String(put?.[1]?.body))).toEqual({ attended: true });
});
