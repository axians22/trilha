import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { type ButtonStyle, buttonClass } from './button-styles.ts';

/** Props of Button: `variant`, `size`, `block` and `icon`, an SVG from icons.tsx shown before the text. */
export type ButtonProps = ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode };

/** An action on this page. Defaults to type="button". */
export function Button({ variant, size, block, icon, className = '', type = 'button', children, ...rest }: ButtonProps) {
  return (
    // eslint-disable-next-line react/button-has-type -- the type comes from props, "button" by default
    <button type={type} className={buttonClass({ variant, size, block }, className)} {...rest}>
      {icon && <span aria-hidden="true" className="inline-flex">{icon}</span>}
      {children}
    </button>
  );
}
