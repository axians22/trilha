import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { StudentPanel } from '../components/StudentPanel.tsx';
import { StudentTrail } from '../components/StudentTrail.tsx';
import { RoteiroPage } from './RoteiroPage.tsx';
import { calendarFile, type Stage } from '../lib/trail.ts';
import { mockApi } from '../test/fetch.ts';

const stage: Stage = { number: 1, meetingAt: null, task: '', callUrl: '', attended: false, delivered: false, submission: null, checks: [0, 1], quiz: [], scores: [], feedback: '', done: false };

it('the student ticks the homework and hands in the link', async () => {
  const fetch = mockApi({ 'GET /trail': { status: 200, body: { stages: [stage] } }, 'PUT /trail/1/work': { status: 204 }, 'PUT /trail/1/submission': { status: 204 } });
  render(<StudentTrail />);
  const detail = await screen.findByRole('region', { name: 'Diagnóstico' });
  const send = within(detail).getByRole('button', { name: 'Entregar tarefa' });
  expect(send).toBeDisabled();
  await userEvent.click(within(detail).getByRole('checkbox', { name: 'Ir no Scallex e escolher 3 vagas interessantes para você' }));
  await userEvent.type(within(detail).getByLabelText('Link da entrega'), 'https://example.com/x');
  await userEvent.click(send);
  const bodies = fetch.mock.calls.filter(([, init]) => init?.method === 'PUT').map(([, init]) => JSON.parse(String(init?.body)));
  expect(bodies).toEqual([{ checks: [0, 1, 2], quiz: [] }, { text: 'https://example.com/x' }]);
});

it('the student opens Início and reads the guides open to everyone', async () => {
  mockApi({ 'GET /trail': { status: 200, body: { stages: [stage] } } });
  render(<StudentTrail />);
  await userEvent.click(await screen.findByRole('button', { name: /Guias abertos a todos/ }));
  const guides = screen.getByRole('region', { name: 'Início' });
  expect(within(guides).getByText('O que melhorar no currículo')).toBeInTheDocument();
  expect(within(guides).getByRole('heading', { name: 'Entrevista de RH' })).toBeInTheDocument();
  expect(within(guides).getByRole('heading', { name: 'Histórias e comportamental' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Diagnóstico' })).not.toBeInTheDocument();
});

it('the mentor grades a mock and marks the attendance', async () => {
  const fetch = mockApi({
    'GET /students/u1': { status: 200, body: { name: 'Ana', email: 'ana@example.com', stages: [stage] } },
    'PUT /students/u1/stages/1/attendance': { status: 204 },
    'PUT /students/u1/stages/1/review': { status: 204 },
  });
  render(<StudentPanel id="u1" current={1} onChanged={() => {}} />);
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Presente no encontro' }));
  await userEvent.click(screen.getByRole('button', { name: 'Código 3' }));
  await userEvent.click(screen.getByRole('button', { name: 'Salvar e enviar ao aluno' }));
  const bodies = fetch.mock.calls.filter(([, init]) => init?.method === 'PUT').map(([, init]) => JSON.parse(String(init?.body)));
  expect(bodies[0]).toEqual({ attended: true });
  expect(bodies[1].scores).toEqual([0, 3, 0, 0, 0, 0]);
});

it('builds a one-hour calendar file', () => {
  expect(calendarFile('Diagnóstico', '2027-01-12T22:00:00.000Z', '')).toContain('DTEND:20270112T230000Z');
});

it('the mentor script holds the full material', () => {
  render(
    <MemoryRouter>
      <RoteiroPage />
    </MemoryRouter>,
  );
  expect(screen.getByText('Salário sem cair na armadilha')).toBeInTheDocument();
  expect(screen.getAllByText('Como conduzir')).toHaveLength(3);
});
