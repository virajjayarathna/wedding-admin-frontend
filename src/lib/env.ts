import 'server-only';
import { z } from 'zod';

// Server-only configuration. Never imported from a 'use client' module —
// the 'server-only' import above makes that a build error instead of a
// leaked secret.
const envSchema = z.object({
  API_BASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(1),
});

const parsed = envSchema.safeParse({
  API_BASE_URL: process.env.API_BASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
});

if (!parsed.success) {
  throw new Error(`Invalid server environment: ${parsed.error.message}`);
}

export const env = parsed.data;
