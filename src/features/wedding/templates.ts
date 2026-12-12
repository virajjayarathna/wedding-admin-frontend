import type { WelcomeTemplate } from './schema';

/**
 * The nine guest templates, as the Style tab describes them: the picker
 * cards, the phone preview's poster and status bar, and which typography
 * settings each one actually reads.
 *
 * The typography facts mirror wedding-client-frontend — templates 3 to 6, 8 and 9 set
 * their own display faces in their CSS modules (features/<template>/*.module.css,
 * `--hl-font-display` and friends), so a heading choice never reaches them.
 * Every template inherits the body font. If a template starts or stops using
 * `font-heading` / `--font-serif`, update `headingOverride` here.
 */

export interface TypeFace {
  family: string;
  /** Where guests see it, in a few words. */
  role: string;
}

export interface TemplateInfo {
  id: WelcomeTemplate;
  title: string;
  tag: string;
  blurb: string;
  /** Colour of the phone status bar over the opening screen. */
  screen: 'light' | 'dark';
  /** Background behind the status bar, so it blends into the opening screen. */
  statusBar: string;
  /** Faces the template always uses, whatever the Typography settings say. */
  signature: TypeFace[];
  /** What the Headings choice changes on this template; null = not used. */
  headingOverride: string | null;
  /** What the Body text choice changes. */
  bodyOverride: string;
}

const SCRIPT: TypeFace = { family: 'Great Vibes', role: 'Couple’s names' };

export const TEMPLATES: readonly TemplateInfo[] = [
  {
    id: 'envelope',
    title: 'Sealed envelope',
    tag: 'Template 1',
    blurb: 'A wax-sealed envelope with the guest’s name. Opens in about 2 seconds.',
    screen: 'light',
    statusBar: 'var(--poster-bg)',
    signature: [SCRIPT],
    headingOverride: 'Guest name, section titles and the invitation card',
    bodyOverride: 'All running text, dates and buttons',
  },
  {
    id: 'garden',
    title: 'A Garden in Bloom',
    tag: 'Template 2',
    blurb: 'A painted garden arch that reveals the couple, then your names. About 8 seconds, skippable.',
    screen: 'light',
    statusBar: '#f4efe4',
    signature: [SCRIPT],
    headingOverride: 'Couple’s names on the opening, section titles',
    bodyOverride: 'All running text, dates and buttons',
  },
  {
    id: 'heirloom',
    title: 'Golden Heirloom',
    tag: 'Template 3',
    blurb: 'A blush envelope under a gold seal, then a linen invitation with a scratch-off date heart, story book and inline RSVP.',
    screen: 'light',
    statusBar: '#f5e6dc',
    signature: [
      { family: 'Cinzel', role: 'Section titles' },
      { family: 'Cormorant Garamond', role: 'Guest name, story, quotes' },
      SCRIPT,
    ],
    headingOverride: null,
    bodyOverride: 'Labels, dates, RSVP form and buttons',
  },
  {
    id: 'pavilion',
    title: 'Gilded Pavilion',
    tag: 'Template 4',
    blurb: 'A gatefold card held by a lotus medallion, then a gilded arch with oil lamps, a fold-out date card, story chapters and inline RSVP.',
    screen: 'light',
    statusBar: '#efe6d6',
    signature: [{ family: 'Cormorant Garamond', role: 'Titles and guest name' }, SCRIPT],
    headingOverride: null,
    bodyOverride: 'Labels, dates, RSVP form and buttons',
  },
  {
    id: 'crimson',
    title: 'Crimson Seal',
    tag: 'Template 5',
    blurb: 'A red wax seal that cracks open, then a richly animated invitation: golden-hour terrace, scratch-off date, page-flip story book, falling petals and inline RSVP. Made for phones.',
    screen: 'light',
    statusBar: '#f3ece0',
    signature: [
      { family: 'Cinzel', role: 'Section titles' },
      { family: 'Cormorant Garamond', role: 'Guest name, story, quotes' },
      SCRIPT,
    ],
    headingOverride: null,
    bodyOverride: 'Labels, dates, RSVP form and buttons',
  },
  {
    id: 'lantern',
    title: 'Lantern Dusk',
    tag: 'Template 6',
    blurb: 'Guests light a lantern and the glow reveals a painted couple at sunset, then a lantern countdown, stacking story cards, a photo reel and inline RSVP. Made for phones.',
    screen: 'dark',
    statusBar: '#120f1c',
    signature: [{ family: 'Playfair Display', role: 'Titles, guest name, countdown' }],
    headingOverride: null,
    bodyOverride: 'Letter, events, RSVP form and dock',
  },
  {
    id: 'snowglobe',
    title: 'Winter Snow Globe',
    tag: 'Template 7',
    blurb: 'Guests shake a snow globe and fall through the glass into a chapel valley at night: falling snow, bauble countdown, footprints through your story, a photo wall and inline RSVP. Made for phones.',
    screen: 'dark',
    statusBar: '#141a33',
    signature: [
      { family: 'Great Vibes', role: 'Guest and couple’s names' },
      { family: 'Playfair Display', role: 'Countdown numerals' },
    ],
    headingOverride: 'Venue name and dress code',
    bodyOverride: 'Letter, the day, RSVP form and tab bar',
  },
  {
    id: 'enchanted',
    title: 'Enchanted Door',
    tag: 'Template 8',
    blurb: 'The couple walk to a door in a flowering tree; it opens and its light floods into an ivory invitation framed by burgundy dahlias, with red butterflies, a gold-thread love story, countdown, photo reel, venue map and inline RSVP. Made for phones.',
    screen: 'dark',
    statusBar: '#2a1712',
    signature: [
      { family: 'Playfair Display', role: 'Names, titles, guest name, countdown' },
      { family: 'Cormorant Garamond', role: 'Letter, story, notes' },
      { family: 'Montserrat', role: 'Small caps labels and buttons' },
      { family: 'Great Vibes', role: 'The ampersands' },
    ],
    headingOverride: null,
    bodyOverride: 'RSVP form labels, fields and send button',
  },
  {
    id: 'silk',
    title: 'Sage & Silk',
    tag: 'Template 9',
    blurb: 'A sage envelope on white silk under a gold wax seal; the seal cracks, two arched cards rise out, and the silk becomes the invitation: arched tiles, a torn-paper countdown, your story on a drawn line, arched details, photo grid, venue map, inline RSVP and a raised RSVP tab. Made for phones.',
    screen: 'light',
    statusBar: '#eef0f2',
    signature: [
      { family: 'Cormorant Garamond', role: 'Names, titles, labels, story and details' },
      { family: 'Great Vibes', role: 'Monogram, guest name and script titles' },
    ],
    headingOverride: null,
    bodyOverride: 'RSVP form notes and messages',
  },
];

export function getTemplate(id: WelcomeTemplate | null | undefined): TemplateInfo {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

const TITLE_LABELS: Readonly<Record<string, string>> = {
  MR: 'Mr.',
  MRS: 'Mrs.',
  MR_AND_MRS: 'Mr. & Mrs.',
  MS: 'Ms.',
  DR: 'Dr.',
  FAMILY: 'The',
  MASTER: 'Master',
  BRIG: 'Brig.',
  BRIG_AND_MRS: 'Brig. and Mrs.',
  MAJ: 'Maj.',
};

/**
 * "Mr. & Mrs. Kasun Perera", "The Perera Family". Same rules as the guest
 * site's guestDisplayName (wedding-client-frontend/src/domain/invite-model.ts),
 * so the preview shows exactly what that guest will see.
 */
export function guestDisplayName(guest: { title: string; firstName: string; lastName: string; isFamily: boolean }): string {
  const title = Object.hasOwn(TITLE_LABELS, guest.title) ? TITLE_LABELS[guest.title] : guest.title;
  const base =
    guest.title === 'FAMILY'
      ? `${title} ${guest.lastName} Family`
      : [title, guest.firstName, guest.lastName].filter(Boolean).join(' ');
  const withFamily = guest.isFamily && guest.title !== 'FAMILY' ? `${base} and Family` : base;
  return withFamily.replace(/\s+/g, ' ').trim();
}
