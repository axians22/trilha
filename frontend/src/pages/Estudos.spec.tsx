import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import { MODULES, STUDIES } from '../estudos/catalogo.ts';
import { resetTopicsCache } from '../lib/estudos-progresso.ts';
import { EstudoPage } from './EstudoPage.tsx';
import { EstudosPage } from './EstudosPage.tsx';

function open(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/aprender" element={<EstudosPage />} />
        <Route path="/aprender/:slug" element={<EstudoPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => resetTopicsCache());

it('lists the 12 studies in the four modules, in the curriculum order', () => {
  open('/aprender');
  expect(STUDIES).toHaveLength(12);
  expect(MODULES.flatMap((module) => module.studies)).toHaveLength(12);
  const list = screen.getAllByRole('list')[0];
  expect(
    within(list)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href')),
  ).toEqual(MODULES.flatMap((module) => module.studies.map((study) => `/aprender/${study.slug}`)));
  expect(screen.getByRole('link', { name: 'Começar' })).toHaveAttribute('href', '/aprender/big-o-notation?topico=what');
});

it('opens a study on its cover and goes page by page', async () => {
  open('/aprender/two-pointers');
  expect(screen.getByRole('heading', { level: 1, name: 'Two Pointers' })).toBeInTheDocument();
  const total = STUDIES.find((study) => study.slug === 'two-pointers')!.sections.length;
  expect(screen.getByText(`Página 1 de ${total}`)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /^1\. .* →$/ }));
  expect(screen.getByText(`Página 2 de ${total}`)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^← Capa$/ })).toBeInTheDocument();
});

it('marks a topic as done and keeps it after the page is opened again', async () => {
  const first = open('/aprender/stack?topico=what');
  await userEvent.click(screen.getByRole('button', { name: 'Concluir' }));
  expect(screen.getByRole('button', { name: '✓ Concluído' })).toHaveAttribute('aria-pressed', 'true');
  first.unmount();
  resetTopicsCache();
  open('/aprender/stack?topico=what');
  expect(screen.getByRole('button', { name: '✓ Concluído' })).toBeInTheDocument();
  expect(screen.getByText(/^1 de \d+ tópicos concluídos$/)).toBeInTheDocument();
});

it('an unknown topic opens the cover, and an unknown study goes back to the list', () => {
  const view = open('/aprender/heap?topico=nao-existe');
  expect(screen.getByText(/^Página 1 de/)).toBeInTheDocument();
  view.unmount();
  open('/aprender/nao-existe');
  expect(screen.getByRole('heading', { level: 1, name: 'Data Structures & Algorithms' })).toBeInTheDocument();
});

it('filters the studies and topics by the title, ignoring case and accents', async () => {
  open('/aprender');
  const search = screen.getByRole('searchbox');
  await userEvent.type(search, 'ARVORE');
  expect(screen.getByRole('status')).toHaveTextContent('2 estudos encontrados.');
  expect(screen.getByRole('link', { name: /Trees/ })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Heap/ })).not.toBeInTheDocument();
  await userEvent.clear(search);
  await userEvent.type(search, 'zzz');
  expect(screen.getByText('Nenhum estudo encontrado.')).toBeInTheDocument();
});
