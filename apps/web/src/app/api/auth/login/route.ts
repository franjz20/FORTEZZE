import { NextResponse } from 'next/server';
import { API_INTERNAL_URL } from '../../../../lib/server-api';
import { AUTH_COOKIE, authCookieOptions } from '../../../../lib/auth-cookie';

export async function POST(req: Request) {
  let body: { user?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Body invalido' }, { status: 400 });
  }

  const res = await fetch(`${API_INTERNAL_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: body.user, password: body.password }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: 'Credenciales invalidas' }));
    return NextResponse.json(data, { status: res.status });
  }

  const data = (await res.json()) as { accessToken: string };
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE, data.accessToken, authCookieOptions());
  return response;
}
