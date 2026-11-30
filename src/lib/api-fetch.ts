import { ApiError, errorMessage } from './api-error';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: { total: number; page: number; limit: number; pages: number };
  total?: number;
}

/**
 * Calls the backend through this app's own /api/proxy BFF route (see
 * src/app/api/proxy/[...path]/route.ts) — same-origin, cookie-authenticated,
 * the JWT never touches this code. `path` is relative, e.g. "admin/guests".
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const response = await fetch(`/api/proxy/${path}`, {
    ...init,
    headers:
      init?.body && !(init.body instanceof FormData)
        ? { 'Content-Type': 'application/json', ...init.headers }
        : init?.headers,
  });

  const body = await response.json().catch(() => null);

  if (!response.ok || !body?.success) {
    throw new ApiError(errorMessage(body, 'Something went wrong.'), response.status);
  }

  return body as ApiEnvelope<T>;
}

export function apiGet<T>(path: string): Promise<T> {
  return apiFetch<T>(path).then((r) => r.data);
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: 'POST',
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  }).then((r) => r.data);
}

export function apiPut<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }).then(
    (r) => r.data
  );
}

export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }).then(
    (r) => r.data
  );
}

export function apiDelete<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: 'DELETE' }).then((r) => r.data);
}

/** For endpoints that also need meta/total alongside data (lists). */
export function apiGetEnvelope<T>(path: string): Promise<ApiEnvelope<T>> {
  return apiFetch<T>(path);
}
