import 'server-only';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { env } from './env';

const COOKIE_NAME = 'session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7d — matches backend JWT_EXPIRES_IN

// Mirrors wedding-backend's src/common/guards/jwt-auth.guard.ts JwtPayload.
// Kept in sync manually — the two repos share no package.
export interface SessionPayload {
  id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  iat: number;
  exp: number;
}

const encodedSecret = new TextEncoder().encode(env.JWT_SECRET);

/**
 * Verifies the backend-issued JWT's signature and expiry. This is a "secure"
 * check in the Next.js auth sense: it does not trust the client, only the
 * shared secret. JWT_SECRET must be set to the same value as the backend's
 * (wedding-backend/.env) — see .env.local.
 */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedSecret, { algorithms: ['HS256'] });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value;
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = await getSessionToken();
  if (!token) return null;
  return verifySessionToken(token);
}

/** Sets the httpOnly session cookie. Call only from a Route Handler. */
export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: MAX_AGE_SECONDS,
    path: '/',
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export { COOKIE_NAME };
