// Canonical across every features/*/api.ts in this app — mirrors Gold-app's
// src/lib/api-error.ts. The backend's envelope is { success, message }
// (NestJS's ValidationPipe can also hand back message as string[], one per
// failing field), so both shapes are normalized to one readable string.
export function errorMessage(body: unknown, fallback: string): string {
  if (typeof body !== 'object' || body === null) return fallback;
  const message = (body as Record<string, unknown>).message;
  if (typeof message === 'string' && message) return message;
  if (Array.isArray(message) && message.length > 0 && message.every((part) => typeof part === 'string')) {
    return message.join(' ');
  }
  return fallback;
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}
