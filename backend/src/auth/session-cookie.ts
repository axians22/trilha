import type { Response } from 'express';
import { sessionCookieName } from './cookies.js';

export function setSessionCookie(res: Response, secure: boolean, token: string, expiresAt: Date): void {
  res.cookie(sessionCookieName(secure), token, {
    httpOnly: true,
    sameSite: 'strict',
    secure,
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: Response, secure: boolean): void {
  res.clearCookie(sessionCookieName(secure), { httpOnly: true, sameSite: 'strict', secure, path: '/' });
}
