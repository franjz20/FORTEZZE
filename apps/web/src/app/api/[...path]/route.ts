import { NextRequest, NextResponse } from 'next/server';
import { API_INTERNAL_URL } from '../../../lib/server-api';
import { getAuthToken } from '../../../lib/auth-cookie';

export const dynamic = 'force-dynamic';

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'content-encoding',
  'content-length',
]);

/**
 * Proxy de /api/* hacia el API NestJS.
 * - Endpoints publicos (catalogo, config, consultations): pasan igual.
 * - Si hay cookie httpOnly fortezze_token, inyecta Authorization: Bearer
 *   (admin, uploads). El token nunca llega al JavaScript del cliente.
 */
async function proxy(req: NextRequest, path: string[]) {
  const url = new URL(req.url);
  const target = `${API_INTERNAL_URL}/${path.join('/')}${url.search}`;

  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const token = await getAuthToken();
  if (token) headers.set('authorization', `Bearer ${token}`);

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const upstream = await fetch(target, {
    method: req.method,
    headers,
    body,
    cache: 'no-store',
    redirect: 'manual',
  });

  const resHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (!HOP_BY_HOP.has(key.toLowerCase())) resHeaders.set(key, value);
  });

  // Buffer para evitar problemas de content-encoding duplicado
  const data = await upstream.arrayBuffer();
  return new NextResponse(data, { status: upstream.status, headers: resHeaders });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path);
}
export async function PUT(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path);
}
