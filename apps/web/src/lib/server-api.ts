/**
 * URL base del API NestJS vista desde el servidor (server components y route handlers).
 * El browser nunca la usa: llama a /api/* que el route handler proxy reenvia.
 */
export const API_INTERNAL_URL =
  process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api';

export class ServerApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function apiGet<T>(path: string, revalidate = 300): Promise<T> {
  const res = await fetch(`${API_INTERNAL_URL}${path}`, {
    next: { revalidate },
  });
  if (!res.ok) {
    throw new ServerApiError(res.status, `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Igual que apiGet pero sin cache (para datos que cambian seguido). */
export async function apiGetNoStore<T>(path: string): Promise<T> {
  const res = await fetch(`${API_INTERNAL_URL}${path}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new ServerApiError(res.status, `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}
