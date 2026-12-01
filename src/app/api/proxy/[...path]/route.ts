import { NextRequest, NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { getSessionToken, verifySessionToken, clearSessionCookie } from '@/lib/session';

// Generic reverse proxy to wedding-backend. The browser never sees the JWT:
// it calls /api/proxy/<path> same-origin, this handler attaches the Bearer
// token read from the httpOnly session cookie, and relays the backend's
// response back verbatim. Backend authorization (JwtAuthGuard/RolesGuard) is
// still the real enforcement — this only keeps the token off the client.
const HOP_BY_HOP_REQUEST_HEADERS = new Set(['host', 'cookie', 'content-length', 'connection']);

async function handle(request: NextRequest, path: string[]): Promise<Response> {
  // Next hands us decoded segments; re-encode each one so a "/" that was
  // sent encoded (%2F) inside a segment stays inside it instead of
  // silently becoming a path separator on the way to the backend.
  const joined = path.map((segment) => encodeURIComponent(segment)).join('/');
  if (joined.startsWith('auth/')) {
    return NextResponse.json({ success: false, message: 'Not found.' }, { status: 404 });
  }

  const token = await getSessionToken();
  if (!token || !(await verifySessionToken(token))) {
    await clearSessionCookie();
    return NextResponse.json({ success: false, message: 'Not authenticated.' }, { status: 401 });
  }

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_REQUEST_HEADERS.has(key.toLowerCase())) headers.set(key, value);
  });
  headers.set('Authorization', `Bearer ${token}`);

  const hasBody = !['GET', 'HEAD'].includes(request.method);

  let backendResponse: Response;
  try {
    backendResponse = await backendFetch(`${joined}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not reach the server. Try again shortly.' }, { status: 502 });
  }

  const responseHeaders = new Headers(backendResponse.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');

  return new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}

interface RouteParams {
  params: Promise<{ path: string[] }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return handle(request, (await params).path);
}
export async function POST(request: NextRequest, { params }: RouteParams) {
  return handle(request, (await params).path);
}
export async function PUT(request: NextRequest, { params }: RouteParams) {
  return handle(request, (await params).path);
}
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  return handle(request, (await params).path);
}
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  return handle(request, (await params).path);
}
