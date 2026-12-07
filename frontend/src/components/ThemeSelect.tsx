import { setChoice, type ThemeChoice, useThemeChoice } from '../lib/theme.ts';

export function ThemeSelect() {
  const choice = useThemeChoice();
  return (
    <label className="flex items-center gap-2 text-sm">
      Tema
      <select
        value={choice}
        onChange={(e) => setChoice(e.target.value as ThemeChoice)}
        className="min-h-11 rounded-[10px] border border-[var(--bar-line)] bg-[var(--bar-bg)] px-2 text-[var(--bar-text)]"
      >
        <option value="system">Sistema</option>
        <option value="light">Claro</option>
        <option value="dark">Escuro</option>
      </select>
    </label>
  );
}
