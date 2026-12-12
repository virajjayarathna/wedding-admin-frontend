// Shared TypeScript types for wedding admin frontend
// Auth types (UserRole, AuthUser) live in features/auth/schema.ts — zod is
// the single source of truth for that shape, not a hand-written duplicate.

export type AdminStatus = 'PENDING' | 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED';
export type RsvpStatus  = 'PENDING' | 'ATTENDING' | 'DECLINING' | 'MAYBE';
export type GuestTitle  = string;
export type MusicType   = 'SPOTIFY' | 'UPLOAD';

// ─── Admin ──────────────────────────────────────────────────────────────────
/**
 * Which invitation card template an admin account renders.
 * WEDDING is the original (bride-first) card; HOME_COMING is the groom's-side
 * card, which flips the couple order and the "daughter & son" wording.
 */
export type CeremonyType = 'WEDDING' | 'HOME_COMING';

export const CEREMONY_TYPE_LABELS: Record<CeremonyType, string> = {
  WEDDING: 'Wedding',
  HOME_COMING: 'Home-coming',
};

export interface Admin {
  id: string;
  email: string;
  displayName: string;
  phone?: string | null;
  status: AdminStatus;
  ceremonyType: CeremonyType;
  subscriptionStart?: string | null;
  subscriptionEnd?: string | null;
  createdAt: string;
  wedding?: WeddingSummary | null;
}

export interface WeddingSummary {
  id: string;
  weddingSlug: string;
  brideName: string;
  groomName: string;
  weddingDate: string;
  isPublished: boolean;
  _count?: { guests: number };
}

// ─── Wedding ─────────────────────────────────────────────────────────────────
export interface TimelineEvent {
  time: string;
  title: string;
  description?: string;
  icon?: string;
}

export interface RsvpContact {
  id: string;
  name: string;
  phone: string;
}

export interface WeddingDetails {
  id: string;
  adminId: string;
  // Set on the parent Admin account by the superadmin, joined in here by
  // GET /admin/wedding — drives the wedding/homecoming preview wording below.
  ceremonyType?: CeremonyType;
  brideName: string;
  groomName: string;
  weddingDate: string;
  weddingSlug: string;
  loveStory?: string | null;
  coverPhotoUrl?: string | null;
  heroPhotoUrl?: string | null;
  /**
   * 1200x630 og:image shown when a guest's invite link is shared on
   * WhatsApp / Facebook / Viber. Normalised in the browser before upload.
   */
  sharePreviewUrl?: string | null;
  galleryUrls: string[];
  venueName?: string | null;
  venueAddress?: string | null;
  venueMapsUrl?: string | null;
  brideFatherName?: string | null;
  groomFatherName?: string | null;
  /** Guest dress code (shown by template 3): title, note and up to 8 hex swatches. */
  dressCode?: string | null;
  dressCodeNote?: string | null;
  dressCodeColors?: string[];
  rsvpContacts: RsvpContact[];
  timeline: TimelineEvent[];
  musicUrl?: string | null;
  musicType?: MusicType | null;
  // ── Theme ──────────────────────────────────────────────────────────────
  // null / absent means "inherit from themePreset", and an unset preset means
  // Classic Gold. See src/lib/theme.ts for how these resolve.
  themePreset?: string | null;
  /** Guest opening screen: 'envelope' (template 1) | 'garden' (template 2) | 'heirloom' (template 3) | 'pavilion' (template 4) | 'crimson' (template 5) | 'lantern' (template 6) | 'snowglobe' (template 7) | 'enchanted' (template 8) | 'silk' (template 9). Null = envelope. */
  welcomeTemplate?: 'envelope' | 'garden' | 'heirloom' | 'pavilion' | 'crimson' | 'lantern' | 'snowglobe' | 'enchanted' | 'silk' | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  bgColor?: string | null;
  surfaceColor?: string | null;
  cardColor?: string | null;
  textColor?: string | null;
  mutedColor?: string | null;
  /** Heading font family. */
  fontFamily?: string | null;
  bodyFont?: string | null;
  pdfLogoUrl?: string | null;
  /** Admin-uploaded finished invitation PDF. */
  customPdfUrl?: string | null;
  /** Which PDF guests download: the app-built card or the uploaded one. */
  pdfSource?: 'GENERATED' | 'CUSTOM';
  pdfFont?: string | null;
  pdfWeddingDay?: string | null;
  pdfStartTime?: string | null;
  pdfEndTime?: string | null;
  pdfCeremonyName?: string | null;
  pdfCeremonyTime?: string | null;
  rsvpDeadline?: string | null;
  isPublished: boolean;
  _count?: { guests: number };
}

// ─── Guest ───────────────────────────────────────────────────────────────────
export interface Guest {
  id: string;
  weddingId: string;
  title: GuestTitle;
  isFamily: boolean;
  firstName: string;
  lastName: string;
  phone?: string | null;
  maxAttendants: number;
  token: string;
  sent: boolean;
  rsvpStatus: RsvpStatus;
  attendingCount?: number | null;
  dietaryNotes?: string | null;
  notes?: string | null;
  rsvpSubmittedAt?: string | null;
  rsvpUpdatedBy?: 'ADMIN' | 'GUEST' | null;
  firstRsvpContactId?: string | null;
  secondRsvpContactId?: string | null;
  createdAt: string;
}

export interface RsvpSummary {
  attending: number;
  declining: number;
  pending: number;
  maybe: number;
  totalGuests: number;
  totalConfirmedHeadcount: number;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export interface SuperAdminDashboard {
  totalAdmins: number;
  activeAdmins: number;
  expiredAdmins: number;
  suspendedAdmins: number;
  totalGuests: number;
}

// ─── API Responses ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: { total: number; page: number; limit: number; pages: number };
}

// ─── WhatsApp ─────────────────────────────────────────────────────────────────
export interface WhatsAppLinkData {
  guestName: string;
  inviteUrl: string;
  whatsappUrl: string;
  message: string;
  hasPhone: boolean;
}
