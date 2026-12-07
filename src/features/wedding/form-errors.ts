import type { FieldError, FieldErrors } from 'react-hook-form';
import type { UpsertWeddingInput } from './schema';

export type EditorTab = 'basics' | 'media' | 'venue_rsvp' | 'timeline' | 'style' | 'pdf';

type FieldKey = keyof UpsertWeddingInput;

/**
 * Where each form field lives and what the admin sees it called, in the
 * order the tabs appear — so a failed save can name the exact field and
 * jump to its tab instead of a generic "check the form".
 */
const FIELDS: Record<FieldKey, { label: string; tab: EditorTab }> = {
  brideName: { label: "Bride's Name", tab: 'basics' },
  groomName: { label: "Groom's Name", tab: 'basics' },
  weddingDate: { label: 'Wedding Date', tab: 'basics' },
  weddingSlug: { label: 'URL Slug', tab: 'basics' },
  loveStory: { label: 'Love Story', tab: 'basics' },
  coverPhotoUrl: { label: 'Cover Photo', tab: 'media' },
  heroPhotoUrl: { label: 'Hero Photo', tab: 'media' },
  sharePreviewUrl: { label: 'Link Preview Image', tab: 'media' },
  galleryUrls: { label: 'Gallery', tab: 'media' },
  musicUrl: { label: 'Background Music', tab: 'media' },
  musicType: { label: 'Music Type', tab: 'media' },
  venueName: { label: 'Venue Name', tab: 'venue_rsvp' },
  venueAddress: { label: 'Venue Address', tab: 'venue_rsvp' },
  venueMapsUrl: { label: 'Google Maps Link', tab: 'venue_rsvp' },
  rsvpContacts: { label: 'RSVP Contacts', tab: 'venue_rsvp' },
  dressCode: { label: 'Dress Code', tab: 'venue_rsvp' },
  dressCodeNote: { label: 'Dress Code Note', tab: 'venue_rsvp' },
  dressCodeColors: { label: 'Dress Code Colours', tab: 'venue_rsvp' },
  themePreset: { label: 'Theme', tab: 'style' },
  welcomeTemplate: { label: 'Opening screen', tab: 'style' },
  primaryColor: { label: 'Accent colour', tab: 'style' },
  accentColor: { label: 'Accent light colour', tab: 'style' },
  bgColor: { label: 'Page background colour', tab: 'style' },
  surfaceColor: { label: 'Section tint colour', tab: 'style' },
  cardColor: { label: 'Card colour', tab: 'style' },
  textColor: { label: 'Text colour', tab: 'style' },
  mutedColor: { label: 'Muted colour', tab: 'style' },
  fontFamily: { label: 'Heading font', tab: 'style' },
  bodyFont: { label: 'Body font', tab: 'style' },
  brideFatherName: { label: "Bride's Father's Name", tab: 'pdf' },
  groomFatherName: { label: "Groom's Father's Name", tab: 'pdf' },
  pdfLogoUrl: { label: 'Invite Logo', tab: 'pdf' },
  customPdfUrl: { label: 'Custom Invitation PDF', tab: 'pdf' },
  pdfSource: { label: 'Invitation PDF Source', tab: 'pdf' },
  pdfFont: { label: 'Invite Font', tab: 'pdf' },
  pdfWeddingDay: { label: 'Wedding Day', tab: 'pdf' },
  pdfStartTime: { label: 'Start Time', tab: 'pdf' },
  pdfEndTime: { label: 'End Time', tab: 'pdf' },
  pdfCeremonyName: { label: 'Ceremony Name', tab: 'pdf' },
  pdfCeremonyTime: { label: 'Ceremony Time', tab: 'pdf' },
  rsvpDeadline: { label: 'RSVP Deadline', tab: 'pdf' },
};

const TAB_NAMES: Record<EditorTab, string> = {
  basics: 'Basics',
  media: 'Photos',
  venue_rsvp: 'Venue & RSVP',
  timeline: 'Timeline',
  style: 'Style',
  pdf: 'PDF Invite',
};

function isFieldError(value: unknown): value is FieldError {
  return typeof value === 'object' && value !== null && typeof (value as FieldError).message === 'string';
}

/** First human-readable message in an error node — array fields (RSVP contacts) nest theirs. */
function firstMessage(node: unknown): string | null {
  if (isFieldError(node) && node.message) return node.message;
  if (typeof node !== 'object' || node === null) return null;
  for (const [key, child] of Object.entries(node)) {
    if (key === 'ref') continue; // a DOM element, never an error
    const found = firstMessage(child);
    if (found) return found;
  }
  return null;
}

export interface FormProblem {
  tab: EditorTab;
  /** The specific problem, e.g. "Wedding date can't be in the past…". */
  message: string;
  /** Where to find it, e.g. "Basics tab → Wedding Date". */
  location: string;
}

/** The first failing field (in tab order) as a toast-ready problem, or null. */
export function firstFormProblem(errors: FieldErrors<UpsertWeddingInput>): FormProblem | null {
  for (const key of Object.keys(FIELDS) as FieldKey[]) {
    // key comes from the fixed FIELDS literal, not user input.
    // eslint-disable-next-line security/detect-object-injection
    const node = errors[key];
    if (!node) continue;
    // eslint-disable-next-line security/detect-object-injection
    const { label, tab } = FIELDS[key];
    return {
      tab,
      message: firstMessage(node) ?? `${label} is invalid.`,
      // eslint-disable-next-line security/detect-object-injection
      location: `${TAB_NAMES[tab]} tab → ${label}`,
    };
  }
  return null;
}
