import { useSyncExternalStore } from 'react';

/**
 * The theme: the person's choice (kept in this browser), or the system's. light-dark() in index.css follows
 * color-scheme, which `data-theme` on <html> overrides. Google's button is drawn by Google, so it is told the same.
 */
export type ResolvedTheme = 'light' | 'dark';
export type ThemeChoice = 'system' | ResolvedTheme;

const QUERY = '(prefers-color-scheme: dark)';
const KEY = 'trilha-theme';
const listeners = new Set<() => void>();

export function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system'; // storage blocked
  }
}

export function applyTheme(choice: ThemeChoice = readChoice()): void {
  if (choice === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = choice;
}

export function setChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // storage blocked: the choice lasts while the page is open
  }
  applyTheme(choice);
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void): () => void {
  const list = window.matchMedia(QUERY);
  list.addEventListener('change', onChange);
  listeners.add(onChange);
  return () => {
    list.removeEventListener('change', onChange);
    listeners.delete(onChange);
  };
}

// What is on <html> is what is on screen, even when storage is blocked.
const current = (): ThemeChoice => (document.documentElement.dataset.theme as ResolvedTheme | undefined) ?? 'system';

const resolved = (): ResolvedTheme => {
  const choice = current();
  if (choice !== 'system') return choice;
  return window.matchMedia(QUERY).matches ? 'dark' : 'light';
};

export const useThemeChoice = (): ThemeChoice => useSyncExternalStore(subscribe, current, () => 'system');

export const useResolvedTheme = (): ResolvedTheme => useSyncExternalStore(subscribe, resolved, () => 'light');
