/**
 * The browser inside an app (Instagram, Facebook, LinkedIn, TikTok...) is an embedded web view: Google refuses its
 * sign-in there, and the person cannot tell why. The sign-in says so and offers the way out
 * (components/InAppBrowserHint.tsx). Ported from Scalex.
 */

/** What the way out depends on: Android can be asked to open the browser, iOS (and the rest) cannot. */
export type InAppPlatform = 'android' | 'ios' | 'other';

const IN_APP_MARKS: RegExp[] = [
  /Instagram/i,
  /FBAN|FBAV|FB_IAB/, // Facebook and Messenger
  /LinkedInApp/i,
  /musical_ly|Bytedance|TikTok/i,
  /\bLine\//,
  /Snapchat/i,
  /Twitter/i,
  /; wv\)/, // any Android WebView
];

/** The platform when the user agent is an app's embedded browser, else null. */
export function inAppBrowser(userAgent: string): InAppPlatform | null {
  if (!IN_APP_MARKS.some((mark) => mark.test(userAgent))) return null;
  if (/Android/i.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios';
  return 'other';
}

export function currentInAppBrowser(): InAppPlatform | null {
  return typeof navigator === 'undefined' ? null : inAppBrowser(navigator.userAgent ?? '');
}

/**
 * An Android `intent://` address that asks the system to open this page in the person's browser, with the page
 * itself as the fallback. Built from the page's own location only.
 */
export function intentUrl(location: Pick<Location, 'host' | 'pathname' | 'search'> = window.location): string {
  const { host, pathname, search } = location;
  const https = `https://${host}${pathname}${search}`;
  return `intent://${host}${pathname}${search}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(https)};end`;
}

/** Copies text with the clipboard API; resolves to whether it worked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
