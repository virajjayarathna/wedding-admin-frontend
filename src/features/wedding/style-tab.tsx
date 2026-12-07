'use client';

import { useFormContext } from 'react-hook-form';
import { RotateCcw, AlertTriangle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  THEME_PRESETS,
  HEADING_FONTS,
  BODY_FONTS,
  getPreset,
  mix,
  resolveTheme,
  themeStyle,
  contrastRatio,
  isDarkTheme,
  type ThemeFields,
  type ThemeTokens,
} from '@/lib/theme';
import type { UpsertWeddingInput } from './schema';
import { WelcomeTemplatePicker } from './welcome-template-picker';

/**
 * The Style tab.
 *
 * Two ideas hold this together. First, a theme is a *complete* palette, not two
 * accent colours — the preset cards below set all six tokens plus the type
 * pairing at once, which is why picking one visibly changes the whole
 * invitation rather than recolouring a few rules. Second, every override is
 * nullable: clearing a field falls back to the preset, so "customised" and
 * "not customised" stay distinguishable and a couple can always get back to a
 * clean starting point without retyping hex codes.
 *
 * The preview is driven by exactly the same `themeStyle()` tokens the invite
 * site consumes, so what it shows is what guests get — if you add a token to
 * src/lib/theme.ts, the preview picks it up for free.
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

const COLOR_FIELDS: Array<{ key: keyof ThemeFormState; presetKey: keyof ThemeTokens; label: string; hint: string }> = [
  { key: 'primaryColor', presetKey: 'primary', label: 'Accent', hint: 'Names, rules, buttons, the monogram' },
  { key: 'accentColor', presetKey: 'primaryLight', label: 'Accent light', hint: 'Hairline borders and soft fills' },
  { key: 'bgColor', presetKey: 'background', label: 'Page background', hint: 'Behind everything' },
  { key: 'surfaceColor', presetKey: 'surface', label: 'Section tint', hint: 'The banded section backgrounds' },
  { key: 'cardColor', presetKey: 'card', label: 'Card', hint: 'Invitation card, modals, inputs' },
  { key: 'textColor', presetKey: 'text', label: 'Text', hint: 'Body copy and headings' },
  { key: 'mutedColor', presetKey: 'muted', label: 'Muted', hint: 'Secondary and de-emphasised text' },
];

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

interface ContrastCheck {
  label: string;
  ratio: number;
  min: number;
}

/**
 * Readability checks. The three text rows use the WCAG AA threshold of 4.5:1.
 * The accent gets a much lower floor (1.8:1) on purpose — it's only ever used
 * for display-size script, hairline rules and the monogram, never body copy,
 * and classic wedding gold on white is ~2.1:1 by nature. All of these are
 * warnings, not blocks.
 */
function contrastChecks(t: ThemeTokens): ContrastCheck[] {
  return [
    { label: 'Body text on page', ratio: contrastRatio(t.text, t.background), min: 4.5 },
    { label: 'Body text on card', ratio: contrastRatio(t.text, t.card), min: 4.5 },
    { label: 'Muted text on page', ratio: contrastRatio(t.muted, t.background), min: 4.5 },
    { label: 'Accent visible on cards', ratio: contrastRatio(t.primary, t.card), min: 1.8 },
  ];
}

export function StyleTab() {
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
  const weddingDate = watch('weddingDate');
  const venueName = watch('venueName');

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
  const checks = contrastChecks(tokens);
  const failing = checks.filter((c) => c.ratio < c.min);

  /** Applying a preset clears every override — one click, one coherent result. */
  function applyPreset(id: string) {
    const p = getPreset(id);
    patch({
      themePreset: p.id,
      primaryColor: '',
      accentColor: '',
      bgColor: '',
      surfaceColor: '',
      cardColor: '',
      textColor: '',
      mutedColor: '',
      fontFamily: '',
      bodyFont: '',
    });
  }

  const dateText = weddingDate
    ? new Date(`${weddingDate}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'The Wedding Day';

  return (
    <div className="grid items-start gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
      {/* Controls */}
      <div className="grid gap-5">
        <WelcomeTemplatePicker envelopePaper={mix(tokens.primaryLight, tokens.text, 0.1)} seal={preset.seal} />
        <div className="rounded-xl border bg-card p-5">
          <h2 className="m-0 text-[15px] font-semibold">Theme</h2>
          <p className="mt-1 mb-4 text-xs text-muted-foreground">
            Sets the colours and typography of the entire invitation — envelope, hero, card, timeline and buttons.
          </p>
          <div className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {THEME_PRESETS.map((p) => {
              const active = p.id === preset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  title={p.blurb}
                  className={`cursor-pointer rounded-lg border-[1.5px] p-2.5 text-left transition-colors ${
                    active ? 'border-primary bg-muted' : 'border-border'
                  }`}
                >
                  <div className="mb-2 flex h-8.5 overflow-hidden rounded-md">
                    <span className="flex-[2]" style={{ background: p.background }} />
                    <span className="flex-1" style={{ background: p.surface }} />
                    <span className="flex-[1.4]" style={{ background: p.primary }} />
                    <span className="flex-1" style={{ background: p.primaryLight }} />
                    <span className="flex-[0.7]" style={{ background: p.text }} />
                  </div>
                  <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                    {active && <Check className="size-3" />}
                    {p.label}
                  </div>
                  <div className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">{p.blurb}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="m-0 text-[15px] font-semibold">Typography</h2>
          <p className="mt-1 mb-3.5 text-xs text-muted-foreground">
            Overrides the preset&apos;s pairing. The script face used for the couple&apos;s names stays Great Vibes.
          </p>
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <FontPicker label="Headings" options={HEADING_FONTS} presetValue={preset.headingFont} value={formState.fontFamily ?? ''} onChange={(v) => patch({ fontFamily: v })} />
            <FontPicker label="Body text" options={BODY_FONTS} presetValue={preset.bodyFont} value={formState.bodyFont ?? ''} onChange={(v) => patch({ bodyFont: v })} />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="m-0 text-[15px] font-semibold">Fine-tune colours</h2>
          <p className="mt-1 text-xs text-muted-foreground">Optional. Anything you don&apos;t touch follows {preset.label}.</p>

          <div className="mt-3.5 grid gap-0.5">
            {COLOR_FIELDS.map((field) => {
              const overridden = isSet(formState[field.key]);
              const current = overridden ? formState[field.key]! : preset[field.presetKey];
              return (
                <div key={field.key} className="flex items-center gap-3 border-b py-2">
                  <input
                    type="color"
                    value={current}
                    onChange={(e) => patch({ [field.key]: e.target.value } as Partial<ThemeFormState>)}
                    className="size-9 shrink-0 cursor-pointer border-none bg-none p-0"
                    aria-label={field.label}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium">{field.label}</div>
                    <div className="text-[11px] text-muted-foreground">{field.hint}</div>
                  </div>
                  <code className="text-[11px] text-muted-foreground uppercase">{current}</code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => patch({ [field.key]: '' } as Partial<ThemeFormState>)}
                    disabled={!overridden}
                    title={overridden ? `Reset to ${preset.label}` : 'Following the preset'}
                    className={overridden ? '' : 'opacity-25'}
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>

          {failing.length > 0 && (
            <div className="mt-4 rounded-lg border border-warning bg-muted p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold">
                <AlertTriangle className="size-3.5" /> Hard to read
              </div>
              <ul className="m-0 pl-4.5 text-[11.5px] leading-relaxed text-muted-foreground">
                {failing.map((c) => (
                  <li key={c.label}>
                    {c.label}: {c.ratio.toFixed(1)}:1 — needs {c.min}:1
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-muted-foreground">Guests will read this on a phone, often outdoors. You can still save it.</p>
            </div>
          )}
        </div>
      </div>

      {/* Live preview */}
      <div className="sticky top-5">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Live preview</p>
        <InvitationPreview
          vars={previewVars}
          tokens={tokens}
          brideName={brideName || 'Sandali'}
          groomName={groomName || 'Heshan'}
          dateText={dateText}
          venueName={venueName || 'Colombo, Sri Lanka'}
        />
        <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          A miniature of the real invitation, drawn with the same theme variables the guest site uses. Photos, gallery
          and music are not shown here.
        </p>
      </div>
    </div>
  );
}

function FontPicker({
  label,
  options,
  presetValue,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  presetValue: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value || '__preset__'} onValueChange={(v) => onChange(v === '__preset__' ? '' : v)}>
        <SelectTrigger className="w-full" style={{ fontFamily: value || presetValue }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__preset__">From theme — {presetValue}</SelectItem>
          {options.map((f) => (
            <SelectItem key={f} value={f} style={{ fontFamily: f }}>
              {f}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/**
 * Miniature of the invitation. Deliberately structural rather than pixel-exact:
 * it shows the four places the palette does the most work — the hero band, the
 * bordered invitation card, a timeline entry and the RSVP button.
 */
function InvitationPreview({
  vars,
  tokens,
  brideName,
  groomName,
  dateText,
  venueName,
}: {
  vars: React.CSSProperties;
  tokens: ThemeTokens;
  brideName: string;
  groomName: string;
  dateText: string;
  venueName: string;
}) {
  const dark = isDarkTheme(tokens);
  return (
    <div
      style={{
        ...vars,
        borderRadius: '18px',
        overflow: 'hidden',
        border: '1px solid var(--color-border-2, var(--border))',
        boxShadow: '0 12px 34px rgba(0,0,0,0.22)',
        background: 'var(--bg-ivory)',
        color: 'var(--charcoal)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div
        style={{
          padding: '30px 18px 26px',
          textAlign: 'center',
          background: `linear-gradient(160deg, var(--bg-cream) 0%, var(--bg-ivory) 55%, var(--bg-cream) 100%)`,
          borderBottom: '1px solid var(--hairline)',
        }}
      >
        <div style={{ fontFamily: 'var(--font-script)', fontSize: '34px', lineHeight: 1.1, color: 'var(--gold)' }}>
          {brideName} &amp; {groomName}
        </div>
        <div style={{ width: '38px', height: '1px', background: 'var(--gold)', opacity: 0.7, margin: '12px auto' }} />
        <div style={{ fontSize: '9.5px', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--earth-brown)' }}>{dateText}</div>
        <div style={{ fontSize: '9.5px', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--earth-brown)', marginTop: '4px' }}>
          {venueName}
        </div>
      </div>

      <div style={{ padding: '22px 16px', background: 'var(--bg-cream)' }}>
        <div
          style={{
            background: 'var(--card)',
            border: '1px solid var(--gold-light)',
            padding: '18px 14px',
            textAlign: 'center',
            boxShadow: '0 10px 22px rgba(0,0,0,0.06)',
            position: 'relative',
          }}
        >
          <div style={{ position: 'absolute', inset: '6px', border: '1px solid var(--gold)', pointerEvents: 'none' }} />
          <div style={{ fontFamily: 'var(--font-script)', fontSize: '34px', color: 'var(--gold)', lineHeight: 1, position: 'relative' }}>
            {brideName[0]}
            {groomName[0]}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '8px',
              letterSpacing: '1.6px',
              textTransform: 'uppercase',
              margin: '12px 0 8px',
              color: 'var(--charcoal)',
              position: 'relative',
            }}
          >
            Request the honour of your presence
          </div>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '11px',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              padding: '7px 0',
              borderTop: '1px solid var(--gold-light)',
              borderBottom: '1px solid var(--gold-light)',
              color: 'var(--charcoal)',
              position: 'relative',
            }}
          >
            Mr. Heshan Dissanayake
          </div>
        </div>
      </div>

      <div style={{ padding: '18px 18px 20px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '3px' }}>
          <span style={{ width: '11px', height: '11px', borderRadius: '50%', border: '2px solid var(--gold)', display: 'block' }} />
          <span style={{ width: '1px', flex: 1, minHeight: '26px', background: 'var(--gold-light)' }} />
        </div>
        <div>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', color: 'var(--gold)' }}>4:00 PM</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '15px', color: 'var(--charcoal)', margin: '2px 0 3px' }}>The Ceremony</div>
          <div style={{ fontSize: '10.5px', color: 'var(--earth-brown)', lineHeight: 1.5 }}>Followed by dinner and dancing.</div>
        </div>
      </div>

      <div style={{ padding: '0 16px 18px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '7px 8px 7px 16px',
            borderRadius: '999px',
            background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)',
            border: '1px solid var(--hairline)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <span style={{ fontSize: '10.5px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--earth-brown)' }}>Gallery · Venue</span>
          <span
            style={{
              padding: '7px 16px',
              borderRadius: '999px',
              fontSize: '10.5px',
              fontWeight: 600,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              background: 'linear-gradient(135deg, var(--gold-light), var(--gold))',
              color: 'var(--on-primary)',
            }}
          >
            RSVP
          </span>
        </div>
      </div>

      <div style={{ background: 'var(--charcoal)', padding: '16px', textAlign: 'center' }}>
        <div style={{ fontSize: '8.5px', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--theme-text-light)', opacity: 0.6 }}>
          Made with love for
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '14px', color: 'var(--gold)', marginTop: '5px' }}>
          {brideName} &amp; {groomName}
        </div>
      </div>
    </div>
  );
}
