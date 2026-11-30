import { ApiError, errorMessage } from '@/lib/api-error';
import type { AuthUser, LoginRequest } from './schema';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    throw new ApiError(errorMessage(data, 'Something went wrong.'), response.status);
  }
  return data;
}

export async function login(input: LoginRequest): Promise<AuthUser> {
  const { user } = await postJson<{ user: AuthUser }>('/api/auth/login', input);
  return user;
}

export async function logout(): Promise<void> {
  await postJson('/api/auth/logout', {});
}

export async function fetchSession(): Promise<AuthUser | null> {
  const response = await fetch('/api/auth/me');
  if (response.status === 401) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) return null;
  return data.user as AuthUser;
}

export async function changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
  await postJson('/api/auth/change-password', input);
}
