import { z } from 'zod';

// Mirrors wedding-backend/src/auth/dto/login.dto.ts
export const loginRequestSchema = z.object({
  role: z.enum(['ADMIN', 'SUPER_ADMIN']),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

// What the login form itself collects — role is fixed per page, not a field.
export const loginFormSchema = loginRequestSchema.omit({ role: true });
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  role: z.enum(['ADMIN', 'SUPER_ADMIN']),
  displayName: z.string().optional(),
  status: z.enum(['PENDING', 'TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED']).optional(),
  subscriptionEnd: z.string().nullable().optional(),
  mustChangePassword: z.boolean().optional(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z.string().min(8, 'Must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Required'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
