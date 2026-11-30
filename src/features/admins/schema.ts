import { z } from 'zod';

// Mirrors wedding-backend/src/admin-management/dto/*.dto.ts
export const createAdminSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
    displayName: z.string().min(2, 'Display name must be at least 2 characters.'),
    phone: z.string().trim().optional(),
    temporaryPassword: z.string().min(8, 'Temporary password must be at least 8 characters.'),
    ceremonyType: z.enum(['WEDDING', 'HOME_COMING']).optional(),
    subscriptionStart: z.string().optional(),
    subscriptionEnd: z.string().optional(),
  })
  .refine((v) => !v.subscriptionStart || !v.subscriptionEnd || v.subscriptionEnd >= v.subscriptionStart, {
    message: 'End date cannot be before the start date.',
    path: ['subscriptionEnd'],
  });

export type CreateAdminInput = z.infer<typeof createAdminSchema>;

export const updateAdminSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').optional(),
  displayName: z.string().min(2, 'Display name must be at least 2 characters.').optional(),
  phone: z.string().trim().optional(),
  ceremonyType: z.enum(['WEDDING', 'HOME_COMING']).optional(),
});

export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;

export const subscriptionSchema = z
  .object({
    status: z.enum(['PENDING', 'TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED']).optional(),
    subscriptionStart: z.string().nullable().optional(),
    subscriptionEnd: z.string().nullable().optional(),
  })
  .refine((v) => !v.subscriptionStart || !v.subscriptionEnd || v.subscriptionEnd >= v.subscriptionStart, {
    message: 'End date cannot be before the start date.',
    path: ['subscriptionEnd'],
  });

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters.'),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
