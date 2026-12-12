'use client';

import { useFormContext } from 'react-hook-form';
import { Field, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lock } from 'lucide-react';
import { HEADING_FONTS, BODY_FONTS, getPreset, mix, resolveTheme, themeStyle, type ThemeFields } from '@/lib/theme';
import { PhonePreview } from './phone-preview/phone-preview';
import type { UpsertWeddingInput } from './schema';
import { getTemplate, type TemplateInfo } from './templates';
import { WelcomeTemplatePicker } from './welcome-template-picker';

/**
 * The Style tab: opening screen, typography, and a phone preview.
 *
 * The preview (phone-preview/) shows a poster of the chosen template drawn
 * from the unsaved form, and on request the real guest page in a frame. Its
 * colours come from the same `themeStyle()` tokens the invite site uses.
 *
 * Typography is template-aware: templates 3 to 7 bring their own display
 * faces, so the card shows those as fixed and offers only the choices the
 * selected template actually reads (see templates.ts). Overrides stay
 * nullable — clearing one falls back to the theme preset.
 */

// fontFamily/bodyFont are widened to `string` here (the schema itself
// constrains them to an enum): the UI's "inherit from preset" state is an
// empty string, converted to null only when the page submits the form.
type ThemeFormState = Pick<
  UpsertWeddingInput,
  'themePreset' | 'primaryColor' | 'accentColor' | 'bgColor' | 'surfaceColor' | 'cardColor' | 'textColor' | 'mutedColor'
> & {
  fontFamily?: string;
  bodyFont?: string;
};

const isSet = (v: string | null | undefined) => !!v && v.trim() !== '';

function formToFields(v: ThemeFormState): ThemeFields {
  return {
    themePreset: v.themePreset || null,
    primaryColor: isSet(v.primaryColor) ? v.primaryColor : null,
    accentColor: isSet(v.accentColor) ? v.accentColor : null,
    bgColor: isSet(v.bgColor) ? v.bgColor : null,
    surfaceColor: isSet(v.surfaceColor) ? v.surfaceColor : null,
    cardColor: isSet(v.cardColor) ? v.cardColor : null,
    textColor: isSet(v.textColor) ? v.textColor : null,
    mutedColor: isSet(v.mutedColor) ? v.mutedColor : null,
    fontFamily: isSet(v.fontFamily) ? v.fontFamily : null,
    bodyFont: isSet(v.bodyFont) ? v.bodyFont : null,
  };
}

export function StyleTab({
  previewUrl,
  guests,
}: {
  previewUrl: string | null;
  /** For the preview's "Preview as" picker. */
  guests: ReadonlyArray<{ id: string; name: string }>;
}) {
  const { watch, setValue } = useFormContext<UpsertWeddingInput>();
  const value = watch([
    'themePreset',
    'primaryColor',
    'accentColor',
    'bgColor',
    'surfaceColor',
    'cardColor',
    'textColor',
    'mutedColor',
    'fontFamily',
    'bodyFont',
  ]);
  const [themePreset, primaryColor, accentColor, bgColor, surfaceColor, cardColor, textColor, mutedColor, fontFamily, bodyFont] =
    value;
  const formState: ThemeFormState = {
    themePreset,
    primaryColor,
    accentColor,
    bgColor,
    surfaceColor,
    cardColor,
    textColor,
    mutedColor,
    fontFamily: fontFamily ?? undefined,
    bodyFont: bodyFont ?? undefined,
  };
  const brideName = watch('brideName');
  const groomName = watch('groomName');
  const template = watch('welcomeTemplate') ?? 'envelope';
  const info = getTemplate(template);

  function patch(update: Partial<ThemeFormState>) {
    // The UI's "inherit from preset" sentinel ('') isn't a member of
    // fontFamily/bodyFont's real enum type — it's normalized to null at
    // submit time (see the page's onSubmit), so this cast is safe.
    (Object.entries(update) as [keyof UpsertWeddingInput, string][]).forEach(([key, v]) =>
      setValue(key, v as never, { shouldDirty: true })
    );
  }

  const preset = getPreset(formState.themePreset);
  // formState is a fresh object every render (built from watch() above), so
  // memoizing on it would never hit — these are cheap pure computations.
  const tokens = resolveTheme(formToFields(formState));
  const previewVars = themeStyle(tokens, preset.seal) as React.CSSProperties;

  return (
    <div className="grid items-start gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
      {/* Controls */}
      <div className="grid gap-5">
        <WelcomeTemplatePicker envelopePaper={mix(tokens.primaryLight, tokens.text, 0.1)} seal={preset.seal} />
        <TypographyCard
          info={info}
          headingValue={formState.fontFamily ?? ''}
          bodyValue={formState.bodyFont ?? ''}
          presetHeading={preset.headingFont}
          presetBody={preset.bodyFont}
          onHeading={(v) => patch({ fontFamily: v })}
          onBody={(v) => patch({ bodyFont: v })}
        />
      </div>

      <div className="sticky top-5">
        <PhonePreview
          template={template}
          names={[brideName || 'Sandali', groomName || 'Heshan']}
          previewUrl={previewUrl}
          themeVars={previewVars}
          guests={guests}
        />
      </div>
    </div>
  );
}

/**
 * Typography for the selected template: the faces it always uses (shown as
 * specimens) and only the overrides it reads, each saying where it shows up.
 * A heading choice made for another template is kept, just not offered here.
 */
function TypographyCard({
  info,
  headingValue,
  bodyValue,
  presetHeading,
  presetBody,
  onHeading,
  onBody,
}: {
  info: TemplateInfo;
  headingValue: string;
  bodyValue: string;
  presetHeading: string;
  presetBody: string;
  onHeading: (v: string) => void;
  onBody: (v: string) => void;
}) {
  return (
    <section className="rounded-xl border bg-card p-5" aria-labelledby="typography-title">
      <h2 id="typography-title" className="m-0 text-[15px] font-semibold">
        Typography
      </h2>
      <p className="mt-1 mb-4 text-xs text-muted-foreground">
        What {info.title} uses. Fixed faces are part of the design; the choices below are yours.
      </p>

      <div className="grid gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          <Lock className="size-3" aria-hidden="true" /> Part of the template
        </p>
        <ul className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
          {info.signature.map((face) => (
            <li key={face.family} className="rounded-lg border bg-muted/40 px-3 py-2.5">
              <span
                aria-hidden="true"
                className="block truncate text-[26px] leading-tight text-foreground"
                style={{ fontFamily: `'${face.family}', serif` }}
              >
                {face.family === 'Great Vibes' ? 'Forever' : 'Aa Bb Cc'}
              </span>
              <span className="mt-1 block text-xs font-medium">{face.family}</span>
              <span className="block text-[11px] text-muted-foreground">{face.role}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {info.headingOverride && (
          <FontPicker
            label="Headings"
            hint={info.headingOverride}
            options={HEADING_FONTS}
            presetValue={presetHeading}
            value={headingValue}
            onChange={onHeading}
          />
        )}
        <FontPicker label="Body text" hint={info.bodyOverride} options={BODY_FONTS} presetValue={presetBody} value={bodyValue} onChange={onBody} />
      </div>
      {!info.headingOverride && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          Headings on this template use its own faces above. A heading font only applies to templates 1, 2 and 7.
        </p>
      )}
    </section>
  );
}

function FontPicker({
  label,
  hint,
  options,
  presetValue,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  options: readonly string[];
  presetValue: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const current = value || presetValue;
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value || '__preset__'} onValueChange={(v) => onChange(v === '__preset__' ? '' : v)}>
        <SelectTrigger className="w-full" style={{ fontFamily: `'${current}'` }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__preset__">From theme — {presetValue}</SelectItem>
          {options.map((f) => (
            <SelectItem key={f} value={f} style={{ fontFamily: `'${f}'` }}>
              {f}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[11px] text-muted-foreground">{hint}</p>
      <p aria-hidden="true" className="truncate text-lg text-foreground" style={{ fontFamily: `'${current}'` }}>
        Join us as we say I do
      </p>
    </Field>
  );
}
