import { z } from 'zod';

// Mirrors wedding-backend/src/guest/dto/guest.dto.ts
export const guestFormSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(50),
  isFamily: z.boolean(),
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  phone: z.string().optional(),
  maxAttendants: z.number().int().min(1).max(20),
  firstRsvpContactId: z.string().optional(),
  secondRsvpContactId: z.string().optional(),
  rsvpStatus: z.enum(['PENDING', 'ATTENDING', 'DECLINING', 'MAYBE']).optional(),
  attendingCount: z.number().int().min(1).optional(),
  dietaryNotes: z.string().max(500).optional(),
  notes: z.string().max(500).optional(),
});

export type GuestFormValues = z.infer<typeof guestFormSchema>;
