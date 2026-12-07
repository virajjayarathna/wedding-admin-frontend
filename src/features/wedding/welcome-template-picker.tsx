'use client';

import Image from 'next/image';
import { Check } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import type { UpsertWeddingInput, WelcomeTemplate } from './schema';

/**
 * Opening screen picker (Style tab). Guests see this before the invitation:
 * template 1 is the sealed envelope, template 2 is "A Garden in Bloom". It
 * changes layout and motion only — colours still come from the theme below,
 * and everything after the opening (hero, RSVP, music, PDF) is identical.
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
                {id === 'garden' ? (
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
