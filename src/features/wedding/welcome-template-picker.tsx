'use client';

import Image from 'next/image';
import { Check } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import type { UpsertWeddingInput, WelcomeTemplate } from './schema';

/**
 * Opening screen picker (Style tab). Guests see this before the invitation:
 * template 1 is the sealed envelope, template 2 is "A Garden in Bloom",
 * template 3 is "Golden Heirloom", template 4 is "Gilded Pavilion". Colours
 * always come from the theme below. Templates 1 and 2 change only the opening;
 * templates 3 and 4 also bring their own invitation layout (3: scratch-off
 * date, story book, arched gallery; 4: fold-out date card, story chapters,
 * order of the day, venue postcard) with an inline RSVP. Music, PDF and the
 * RSVP data are the same for all four.
 *
 * Unset (null) behaves as the envelope here and on the guest site.
 */
const OPTIONS: ReadonlyArray<{ id: WelcomeTemplate; title: string; tag: string; blurb: string }> = [
  {
    id: 'envelope',
    title: 'Sealed envelope',
    tag: 'Template 1',
    blurb: 'A wax-sealed envelope with the guest’s name. Opens in about 2 seconds.',
  },
  {
    id: 'garden',
    title: 'A Garden in Bloom',
    tag: 'Template 2',
    blurb: 'A painted garden arch that reveals the couple, then your names. About 8 seconds, skippable.',
  },
  {
    id: 'heirloom',
    title: 'Golden Heirloom',
    tag: 'Template 3',
    blurb: 'A blush envelope under a gold seal, then a linen invitation with a scratch-off date heart, story book and inline RSVP.',
  },
  {
    id: 'pavilion',
    title: 'Gilded Pavilion',
    tag: 'Template 4',
    blurb: 'A gatefold card held by a lotus medallion, then a gilded arch with oil lamps, a fold-out date card, story chapters and inline RSVP.',
  },
];

export function WelcomeTemplatePicker({ envelopePaper, seal }: { envelopePaper: string; seal: string }) {
  const { watch, setValue } = useFormContext<UpsertWeddingInput>();
  const current: WelcomeTemplate = watch('welcomeTemplate') ?? 'envelope';

  return (
    <fieldset className="m-0 rounded-xl border bg-card p-5">
      <legend className="sr-only">Opening screen</legend>
      <h2 className="m-0 text-[15px] font-semibold" aria-hidden="true">
        Opening screen
      </h2>
      <p className="mt-1 mb-4 text-xs text-muted-foreground">
        What guests tap to open their invitation. Music starts on that tap. Save, then use Preview as guest to watch it.
      </p>
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
        {OPTIONS.map((option) => {
          const { id } = option;
          const active = id === current;
          return (
            <label
              key={id}
              className={`relative cursor-pointer rounded-lg border-[1.5px] p-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                active ? 'border-primary bg-muted' : 'border-border hover:border-muted-foreground/40'
              }`}
            >
              <input
                type="radio"
                name="welcomeTemplate"
                value={id}
                checked={active}
                onChange={() => setValue('welcomeTemplate', id, { shouldDirty: true })}
                className="sr-only"
              />
              <div className="mb-2.5 aspect-[4/3] overflow-hidden rounded-md bg-muted">
                {id === 'pavilion' ? (
                  <PavilionThumb />
                ) : id === 'heirloom' ? (
                  <HeirloomThumb paper={envelopePaper} />
                ) : id === 'garden' ? (
                  <Image
                    src="/templates/garden-thumb.webp"
                    alt=""
                    width={320}
                    height={400}
                    className="size-full object-cover object-[50%_45%]"
                  />
                ) : (
                  <EnvelopeThumb paper={envelopePaper} seal={seal} />
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                {active && <Check className="size-3.5" aria-hidden="true" />}
                {option.title}
              </div>
              <div className="mt-0.5 text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">{option.tag}</div>
              <div className="mt-1 text-[11px] leading-snug text-muted-foreground">{option.blurb}</div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Template 3: blush envelope, flap seam and a scalloped gold seal with a heart. */
function HeirloomThumb({ paper }: { paper: string }) {
  const lobes = Array.from({ length: 10 }, (_, index) => (index * 36 * Math.PI) / 180);
  return (
    <svg viewBox="0 0 160 120" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id="heirloom-thumb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3e3b3" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#9a7a2c" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="#f5e6dc" />
      <rect width="160" height="120" fill={paper} opacity="0.12" />
      <path d="M0 0 H160 V52 L80 70 L0 52 Z" fill="#f8ece4" />
      <path d="M0 52 L80 70 L160 52" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.8" />
      {lobes.map((angle) => (
        <circle key={angle} cx={80 + 17 * Math.cos(angle)} cy={70 + 17 * Math.sin(angle)} r="6.5" fill="url(#heirloom-thumb-gold)" />
      ))}
      <circle cx="80" cy="70" r="18" fill="#fbf6ea" stroke="url(#heirloom-thumb-gold)" strokeWidth="1.5" />
      <path d="M80 66 C 78.5 62.5, 72 63, 72 68 C 72 72, 76.5 75, 80 78 C 83.5 75, 88 72, 88 68 C 88 63, 81.5 62.5, 80 66 Z" fill="url(#heirloom-thumb-gold)" />
      <text x="80" y="104" textAnchor="middle" fontSize="7" fontStyle="italic" fill="#a8873a" fontFamily="serif">
        Dear Guest
      </text>
    </svg>
  );
}

/** Template 4: ivory gatefold doors meeting at a gold lotus medallion. */
function PavilionThumb() {
  const petals = Array.from({ length: 16 }, (_, index) => index * 22.5);
  return (
    <svg viewBox="0 0 160 120" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id="pavilion-thumb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3e3b3" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#9a7a2c" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="#efe6d6" />
      <rect x="6" y="6" width="73.5" height="108" fill="#fbf8f1" />
      <rect x="80.5" y="6" width="73.5" height="108" fill="#fbf8f1" />
      <rect x="10" y="10" width="140" height="100" fill="none" stroke="#c9a24a" strokeWidth="0.6" />
      <line x1="80" y1="6" x2="80" y2="114" stroke="url(#pavilion-thumb-gold)" strokeWidth="0.8" />
      {petals.map((deg) => (
        <path
          key={deg}
          d="M80 46 C 76 49, 76 53, 80 56 C 84 53, 84 49, 80 46 Z"
          transform={`rotate(${deg} 80 60) translate(0 -6)`}
          fill="url(#pavilion-thumb-gold)"
        />
      ))}
      <circle cx="80" cy="60" r="11" fill="url(#pavilion-thumb-gold)" />
      <circle cx="80" cy="60" r="9.5" fill="#fbf6ea" />
      <path d="M80 54 C 77.5 57, 77.5 60, 80 63 C 82.5 60, 82.5 57, 80 54 Z M80 63 C 76 62, 74 59.5, 73.5 57 C 76.5 57.5, 78.5 59.5, 80 63 Z M80 63 C 84 62, 86 59.5, 86.5 57 C 83.5 57.5, 81.5 59.5, 80 63 Z" fill="url(#pavilion-thumb-gold)" />
      <text x="80" y="102" textAnchor="middle" fontSize="7" fontStyle="italic" fill="#a8873a" fontFamily="serif">
        Dear Guest
      </text>
    </svg>
  );
}

/** Tiny envelope in the current theme's paper and seal colours. */
function EnvelopeThumb({ paper, seal }: { paper: string; seal: string }) {
  return (
    <svg viewBox="0 0 160 120" className="size-full" aria-hidden="true">
      <rect width="160" height="120" fill={paper} opacity="0.35" />
      <rect x="28" y="30" width="104" height="66" rx="3" fill={paper} />
      <path d="M28 33 L80 70 L132 33" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1.2" />
      <path d="M28 96 L68 62 M132 96 L92 62" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
      <circle cx="80" cy="68" r="9" fill={seal} />
      <circle cx="80" cy="68" r="5.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  );
}
