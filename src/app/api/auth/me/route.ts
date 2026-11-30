import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { getSession, getSessionToken, clearSessionCookie } from '@/lib/session';

export async function GET() {
  const session = await getSession();
  if (!session) {
    await clearSessionCookie();
    return NextResponse.json({ success: false, message: 'Not authenticated.' }, { status: 401 });
  }

  // ADMIN has a real backend profile endpoint — use it so status/subscription
  // are always fresh, not just what was true at login time.
  if (session.role === 'ADMIN') {
    const token = await getSessionToken();
    let backendResponse: Response;
    try {
      backendResponse = await backendFetch('auth/admin/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Backend unreachable — the session itself is still valid (verified
      // above), so don't clear the cookie over a transient outage.
      return NextResponse.json({ success: false, message: 'Could not reach the server.' }, { status: 502 });
    }
    const data = await backendResponse.json().catch(() => null);
    if (!backendResponse.ok || !data?.data) {
      await clearSessionCookie();
      return NextResponse.json({ success: false, message: 'Session expired.' }, { status: 401 });
    }
    return NextResponse.json({ success: true, user: { ...data.data, role: 'ADMIN' as const } });
  }

  // SUPER_ADMIN has no /me endpoint on the backend. The verified JWT claims
  // (signature + expiry already checked in getSession) are all we have.
  return NextResponse.json({
    success: true,
    user: { id: session.id, email: session.email, role: session.role },
  });
}
