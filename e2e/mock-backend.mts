import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { SignJWT } from 'jose';

/**
 * A minimal stand-in for wedding-backend, used only by the Playwright suite.
 * No Docker/Postgres is available in CI for this repo, so this covers the
 * handful of endpoints the e2e specs actually exercise — just enough to
 * drive real login/logout/guard flows through the real BFF routes
 * (src/app/api/auth/*, src/app/api/proxy/*) end to end, rather than mocking
 * those routes away.
 */

export const MOCK_JWT_SECRET = 'e2e-test-secret-do-not-use-elsewhere';
const PORT = 4100;

const ADMIN_USER = {
  id: 'admin-1',
  email: 'couple@example.com',
  displayName: 'Test Couple',
  role: 'ADMIN' as const,
  status: 'ACTIVE' as const,
  subscriptionEnd: '2030-01-01T00:00:00.000Z',
};

const SUPER_ADMIN_USER = { id: 'super-1', email: 'owner@example.com', role: 'SUPER_ADMIN' as const };

async function sign(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(new TextEncoder().encode(MOCK_JWT_SECRET));
}

function json(res: import('node:http').ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

export function startMockBackend() {
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
      const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null;

      // Playwright's webServer readiness probe GETs "/" and treats any
      // non-2xx/3xx response as "not ready yet" — so this needs a real 200,
      // not the generic 404 fallback below.
      if (req.method === 'GET' && url.pathname === '/') {
        return json(res, 200, { ok: true });
      }

      if (req.method === 'POST' && url.pathname === '/v1/auth/admin/login') {
        if (body?.email === ADMIN_USER.email && body?.password === 'password123') {
          return json(res, 200, { token: await sign({ id: ADMIN_USER.id, email: ADMIN_USER.email, role: 'ADMIN' }), user: ADMIN_USER });
        }
        return json(res, 401, { success: false, message: 'Password incorrect' });
      }

      if (req.method === 'POST' && url.pathname === '/v1/auth/superadmin/login') {
        if (body?.email === SUPER_ADMIN_USER.email && body?.password === 'password123') {
          return json(res, 200, {
            token: await sign({ id: SUPER_ADMIN_USER.id, email: SUPER_ADMIN_USER.email, role: 'SUPER_ADMIN' }),
            user: SUPER_ADMIN_USER,
          });
        }
        return json(res, 401, { success: false, message: 'Password incorrect' });
      }

      if (req.method === 'GET' && url.pathname === '/v1/auth/admin/me') {
        return json(res, 200, { success: true, data: ADMIN_USER });
      }

      if (req.method === 'GET' && url.pathname === '/v1/admin/wedding') {
        return json(res, 404, { success: false, message: 'No wedding set up yet' });
      }

      if (req.method === 'GET' && url.pathname === '/v1/admin/guests/rsvp-summary') {
        return json(res, 200, {
          success: true,
          data: { attending: 0, declining: 0, pending: 0, maybe: 0, totalGuests: 0, totalConfirmedHeadcount: 0 },
        });
      }

      if (req.method === 'GET' && url.pathname === '/v1/admin/guests') {
        return json(res, 200, { success: true, data: [], total: 0 });
      }

      if (req.method === 'GET' && url.pathname === '/v1/superadmin/dashboard') {
        return json(res, 200, {
          success: true,
          data: { totalAdmins: 1, activeAdmins: 1, expiredAdmins: 0, suspendedAdmins: 0, totalGuests: 0 },
        });
      }

      if (req.method === 'GET' && url.pathname === '/v1/superadmin/admins') {
        return json(res, 200, { success: true, data: [], meta: { total: 0, page: 1, limit: 20, pages: 0 } });
      }

      return json(res, 404, { success: false, message: 'Not found in mock backend' });
    });
  });

  return new Promise<{ close: () => Promise<void> }>((resolve) => {
    server.listen(PORT, () => {
      resolve({ close: () => new Promise((r) => server.close(() => r())) });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startMockBackend().then(() => {
    console.log(`Mock backend listening on http://localhost:${PORT}`);
  });
}
