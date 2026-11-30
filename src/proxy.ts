import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/session';

// Next.js 16 "Proxy" (formerly middleware). Optimistic redirect only — it
// verifies the JWT's signature and expiry (via the shared JWT_SECRET) so
// it's not purely a presence check, but the real authorization for every
// data request still happens on the backend through /api/proxy/*. See
// https://nextjs.org/docs/app/guides/authentication#optimistic-checks-with-proxy-optional

const ADMIN_PREFIXES = ['/dashboard', '/wedding', '/guests'];
const SUPER_ADMIN_PREFIX = '/superadmin';
const SUPER_ADMIN_LOGIN = '/superadmin/login';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = ADMIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isSuperAdminRoute =
    pathname !== SUPER_ADMIN_LOGIN && (pathname === SUPER_ADMIN_PREFIX || pathname.startsWith(`${SUPER_ADMIN_PREFIX}/`));
  const isAdminLogin = pathname === '/login';
  const isSuperAdminLogin = pathname === SUPER_ADMIN_LOGIN;

  if (!isAdminRoute && !isSuperAdminRoute && !isAdminLogin && !isSuperAdminLogin) {
    return NextResponse.next();
  }

  const token = request.cookies.get('session')?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (isAdminRoute && session?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (isSuperAdminRoute && session?.role !== 'SUPER_ADMIN') {
    return NextResponse.redirect(new URL(SUPER_ADMIN_LOGIN, request.url));
  }
  if (isAdminLogin && session?.role === 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  if (isSuperAdminLogin && session?.role === 'SUPER_ADMIN') {
    return NextResponse.redirect(new URL(SUPER_ADMIN_PREFIX, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
