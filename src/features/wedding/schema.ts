import { z } from 'zod';
import { todayDateInput } from './dates';

// Mirrors wedding-backend/src/wedding/dto/upsert-wedding.dto.ts
// '' is the form's "no custom colour, use the preset" value (the style tab
// and onSubmit both map it to null before sending), so it must validate.
const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a 6-digit hex colour, e.g. #C9A227')
  .or(z.literal(''));

/** Guest opening screens. Keep in sync with the backend DTO and the guest app (domain/welcome-template.ts). */
export const WELCOME_TEMPLATES = ['envelope', 'garden', 'heirloom', 'pavilion', 'crimson', 'lantern', 'snowglobe', 'enchanted', 'silk'] as const;
export type WelcomeTemplate = (typeof WELCOME_TEMPLATES)[number];

export const HEADING_FONTS = ['Playfair Display', 'Cormorant Garamond', 'Lora', 'Cinzel', 'Montserrat'] as const;
export const BODY_FONTS = ['Montserrat', 'Inter', 'Lora', 'Cormorant Garamond'] as const;

export const rsvpContactSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Name is required.'),
  phone: z.string().min(1, 'Phone is required.'),
});

export const upsertWeddingSchema = z.object({
  brideName: z.string().min(1, "Bride's name is required."),
  groomName: z.string().min(1, "Groom's name is required."),
  weddingDate: z
    .string()
    .min(1, 'Wedding date is required.')
    // yyyy-mm-dd strings compare correctly as text. Blank is left to min(1).
    .refine((value) => !value || value >= todayDateInput(), {
      message: "Wedding date can't be in the past. Please choose today or a later date.",
    }),
  weddingSlug: z
    .string()
    .min(2, 'Slug must be at least 2 characters.')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  loveStory: z.string().optional(),
  coverPhotoUrl: z.string().optional().nullable(),
  heroPhotoUrl: z.string().optional().nullable(),
  sharePreviewUrl: z.string().optional().nullable(),
  galleryUrls: z.array(z.string()).optional(),
  venueName: z.string().optional(),
  venueAddress: z.string().optional(),
  venueMapsUrl: z.string().optional().nullable(),
  brideFatherName: z.string().optional().nullable(),
  groomFatherName: z.string().optional().nullable(),
  dressCode: z.string().max(80, 'Keep the dress code under 80 characters.').optional().nullable(),
  dressCodeNote: z.string().max(300, 'Keep the dress code note under 300 characters.').optional().nullable(),
  dressCodeColors: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a 6-digit hex colour, e.g. #C9A227'))
    .max(8, 'Up to 8 dress code colours.')
    .optional(),
  musicUrl: z.string().optional().nullable(),
  musicType: z.enum(['SPOTIFY', 'UPLOAD']).optional().nullable(),
  themePreset: z.string().max(40).optional().nullable(),
  primaryColor: hexColor.optional().nullable(),
  accentColor: hexColor.optional().nullable(),
  bgColor: hexColor.optional().nullable(),
  surfaceColor: hexColor.optional().nullable(),
  cardColor: hexColor.optional().nullable(),
  textColor: hexColor.optional().nullable(),
  mutedColor: hexColor.optional().nullable(),
  fontFamily: z.enum(HEADING_FONTS).optional().nullable(),
  bodyFont: z.enum(BODY_FONTS).optional().nullable(),
  welcomeTemplate: z.enum(WELCOME_TEMPLATES).optional().nullable(),
  pdfLogoUrl: z.string().optional().nullable(),
  customPdfUrl: z.string().optional().nullable(),
  pdfSource: z.enum(['GENERATED', 'CUSTOM']).optional(),
  pdfFont: z.string().optional(),
  pdfWeddingDay: z.string().optional(),
  pdfStartTime: z.string().optional(),
  pdfEndTime: z.string().optional(),
  pdfCeremonyName: z.string().optional(),
  pdfCeremonyTime: z.string().optional(),
  rsvpDeadline: z.string().optional().nullable(),
  rsvpContacts: z.array(rsvpContactSchema).max(8, 'You can add up to 8 RSVP contacts.').optional(),
});

export type UpsertWeddingInput = z.infer<typeof upsertWeddingSchema>;

export const timelineEventSchema = z.object({
  time: z.string().min(1, 'Time is required.'),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export type TimelineEvent = z.infer<typeof timelineEventSchema>;
