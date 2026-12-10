import type { ReactNode } from 'react';

/**
 * Stroke SVG icons (no emoji, no unicode glyphs: see docs/claude-stack/frontend-estilo.md).
 * Every icon draws in `currentColor`, is 18px by default and is `aria-hidden`: the accessible name comes from
 * the text next to it or from the button's `aria-label` / `label`.
 */
export interface IconProps {
  /** Width and height in px. Default 18. */
  size?: number;
  className?: string;
}

function Svg({ size = 18, className, fill = 'none', children }: IconProps & { fill?: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      {children}
    </svg>
  );
}


export function Alert(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </Svg>
  );
}

export function Info(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </Svg>
  );
}

export function Check(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 6 9 17l-5-5" />
    </Svg>
  );
}

/** A house: the "Início" stop of the trail. */
export function Home(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
    </Svg>
  );
}

export function Copy(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Svg>
  );
}

export function ExternalLink(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14 21 3" />
    </Svg>
  );
}

export function LogOut(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </Svg>
  );
}

/** A calendar: the meetings of the trail. */
export function Calendar(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </Svg>
  );
}

export function Spinner({ className, ...props }: IconProps) {
  return (
    <Svg {...props} className={['animate-spin', className].filter(Boolean).join(' ')}>
      <path d="M21 12a9 9 0 1 1-6.2-8.6" />
    </Svg>
  );
}

/**
 * The Trilha mark (from the mockup): a winding path with two stops walked in teal and the next one still open.
 * Draws in currentColor; the stops are --accent.
 */
export function TrailMark({ size = 28, className }: IconProps) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 32 32" className={['shrink-0', className].filter(Boolean).join(' ')}>
      <path d="M4 26c6 0 6-8 12-8s6-8 12-8" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
      <circle cx="4" cy="26" r="3.5" fill="var(--accent)" />
      <circle cx="16" cy="18" r="3.5" fill="var(--accent)" />
      <circle cx="28" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth={2.5} />
    </svg>
  );
}


/**
 * Brand marks of the sign-in providers, filled (not stroke) like the official logos. GitHub's follows the text colour;
 * Microsoft's and LinkedIn's keep their brand colours (the --logo-* tokens), the one exception to the token rule.
 */
function Logo({ size = 18, className, viewBox = '0 0 24 24', children }: IconProps & { viewBox?: string; children: ReactNode }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox={viewBox} className={['shrink-0', className].filter(Boolean).join(' ')}>
      {children}
    </svg>
  );
}

/** Microsoft's four squares. */
export function MicrosoftLogo(props: IconProps) {
  return (
    <Logo {...props} viewBox="0 0 23 23">
      <path fill="var(--logo-microsoft-red)" d="M1 1h10v10H1z" />
      <path fill="var(--logo-microsoft-green)" d="M12 1h10v10H12z" />
      <path fill="var(--logo-microsoft-blue)" d="M1 12h10v10H1z" />
      <path fill="var(--logo-microsoft-yellow)" d="M12 12h10v10H12z" />
    </Logo>
  );
}

/** GitHub's Octocat mark, in the text colour (black on light, white on dark, as GitHub asks). */
export function GitHubLogo(props: IconProps) {
  return (
    <Logo {...props}>
      <path
        fill="currentColor"
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
      />
    </Logo>
  );
}

/** LinkedIn's "in" square: white letters on the LinkedIn blue, in both themes. */
export function LinkedInLogo(props: IconProps) {
  return (
    <Logo {...props}>
      <rect x="3" y="3" width="18" height="18" fill="var(--logo-linkedin-ink)" />
      <path
        fill="var(--logo-linkedin)"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 4.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      />
    </Logo>
  );
}

