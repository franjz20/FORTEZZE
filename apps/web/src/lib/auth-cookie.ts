import { cookies } from 'next/headers';

export const AUTH_COOKIE = 'fortezze_token';
// Mismo default que JWT_EXPIRES_IN del API (8hs)
export const AUTH_COOKIE_MAX_AGE = 8 * 60 * 60;

export async function getAuthToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(AUTH_COOKIE)?.value;
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: AUTH_COOKIE_MAX_AGE,
  };
}
