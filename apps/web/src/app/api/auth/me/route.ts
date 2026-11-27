import { NextResponse } from 'next/server';
import { API_INTERNAL_URL } from '../../../../lib/server-api';
import { getAuthToken } from '../../../../lib/auth-cookie';

export async function GET() {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const res = await fetch(`${API_INTERNAL_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true });
}
