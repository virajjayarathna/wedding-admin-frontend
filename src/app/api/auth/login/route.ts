import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { setSessionCookie } from '@/lib/session';
import { loginRequestSchema } from '@/features/auth/schema';

const LOGIN_PATH: Record<'ADMIN' | 'SUPER_ADMIN', string> = {
  ADMIN: 'auth/admin/login',
  SUPER_ADMIN: 'auth/superadmin/login',
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Invalid login request.' }, { status: 400 });
  }

  const { role, email, password } = parsed.data;

  let backendResponse: Response;
  try {
    // role is constrained to the zod enum above, not attacker-controlled input.
    // eslint-disable-next-line security/detect-object-injection
    backendResponse = await backendFetch(LOGIN_PATH[role], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not reach the server. Try again shortly.' }, { status: 502 });
  }

  const data = await backendResponse.json().catch(() => null);

  if (!backendResponse.ok || !data?.token) {
    return NextResponse.json(
      { success: false, message: data?.message ?? 'Sign in failed.' },
      { status: backendResponse.status || 401 }
    );
  }

  // The JWT never reaches the browser: it lives only in this httpOnly
  // cookie, so XSS on this page can't exfiltrate it.
  await setSessionCookie(data.token);

  return NextResponse.json({ success: true, user: data.user });
}
