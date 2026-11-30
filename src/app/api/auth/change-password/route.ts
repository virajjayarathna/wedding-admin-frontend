import { NextRequest, NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { getSession, getSessionToken, clearSessionCookie } from '@/lib/session';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    await clearSessionCookie();
    return NextResponse.json({ success: false, message: 'Not authenticated.' }, { status: 401 });
  }

  const token = await getSessionToken();
  const body = await request.text();

  let backendResponse: Response;
  try {
    backendResponse = await backendFetch('auth/admin/change-password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not reach the server. Try again shortly.' }, { status: 502 });
  }

  const data = await backendResponse.json().catch(() => null);
  return NextResponse.json(data ?? { success: false, message: 'Something went wrong.' }, { status: backendResponse.status });
}
