/**
 * Look of every clickable (Button, and links that look like one). Colors come only from the tokens in index.css.
 *
 * - primary: teal fill with ink text, the one action that matters on a screen.
 * - secondary: outlined, on the panel (default).
 * - bar: outlined in light text, for the ink header bar.
 *
 * Every size is at least 44px high (touch target). The focus ring is the global :focus-visible rule.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'bar';
export type ButtonSize = 'sm' | 'md';

export interface ButtonStyle {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width. */
  block?: boolean;
}

const BASE =
  'inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border font-semibold ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] ' +
    'hover:bg-[color-mix(in_srgb,var(--accent)_88%,white)] active:bg-[color-mix(in_srgb,var(--accent)_80%,black)]',
  secondary:
    'border-[var(--line)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--text)] ' +
    'active:bg-[color-mix(in_srgb,var(--text)_8%,var(--panel))]',
  bar:
    'border-[var(--bar-line)] bg-transparent text-[var(--bar-text)] hover:border-[var(--bar-text)] ' +
    'active:bg-[color-mix(in_srgb,var(--bar-text)_12%,transparent)]',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'px-3.5 text-sm',
  md: 'px-4 text-[15px]',
};

export function buttonClass({ variant = 'secondary', size = 'md', block = false }: ButtonStyle = {}, extra = ''): string {
  return [BASE, VARIANTS[variant], SIZES[size], block ? 'w-full' : '', extra].filter(Boolean).join(' ');
}
