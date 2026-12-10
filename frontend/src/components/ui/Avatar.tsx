import { useState } from 'react';

/** "Ana Maria Silva" -> "AS"; no name -> the first letter of the e-mail. */
export function initials(name: string | null | undefined, email: string): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return email.charAt(0).toUpperCase();
  const first = words[0].charAt(0);
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}

const SIZES = {
  sm: 'h-8 w-8 text-sm',
  lg: 'h-16 w-16 text-xl',
} as const;

export interface AvatarProps {
  name?: string | null;
  email?: string;
  url?: string | null;
  size?: keyof typeof SIZES;
}

/**
 * The provider's photo, or the initials in a circle when there is none or it fails to load (photo URLs expire).
 * Always decorative: the name is next to it.
 */
export function Avatar({ name, email = '', url, size = 'lg' }: AvatarProps) {
  // Remember which URL failed, so a new photo URL gets a fresh try without an effect.
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const frame = `${SIZES[size]} shrink-0 rounded-full`;
  if (url && url !== brokenUrl) {
    return <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setBrokenUrl(url)} className={`${frame} bg-[var(--stop)] object-cover`} />;
  }
  return (
    <span
      aria-hidden="true"
      data-testid="avatar-initials"
      className={`${frame} flex select-none items-center justify-center bg-indigo-600 font-semibold text-white`}
    >
      {initials(name, email)}
    </span>
  );
}
