import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { applyTheme, readChoice } from '../lib/theme.ts';
import { ThemeSelect } from './ThemeSelect.tsx';

afterEach(() => applyTheme('system'));

it('applies and remembers the chosen theme, and goes back to the system one', async () => {
  render(<ThemeSelect />);
  const select = screen.getByRole('combobox', { name: 'Tema' });
  await userEvent.selectOptions(select, 'dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(readChoice()).toBe('dark');
  await userEvent.selectOptions(select, 'system');
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(readChoice()).toBe('system');
});
