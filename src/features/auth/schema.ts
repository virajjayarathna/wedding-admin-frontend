import { z } from 'zod';

// Mirrors wedding-backend/src/auth/dto/login.dto.ts
export const loginRequestSchema = z.object({
  role: z.enum(['ADMIN', 'SUPER_ADMIN']),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  role: z.enum(['ADMIN', 'SUPER_ADMIN']),
  displayName: z.string().optional(),
  status: z.enum(['PENDING', 'TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED']).optional(),
  subscriptionEnd: z.string().nullable().optional(),
});

export type AuthUser = z.infer<typeof authUserSchema>;
