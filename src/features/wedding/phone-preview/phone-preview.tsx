'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFormState } from 'react-hook-form';
import { Loader2, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { UpsertWeddingInput, WelcomeTemplate } from '../schema';
import { getTemplate } from '../templates';
import { IPhoneFrame } from './iphone-frame';
import { TemplatePoster } from './template-poster';

const SAMPLE_GUEST = 'Mr. & Mrs. Silva';
const SAMPLE_ID = '__sample__';

/**
 * The Style tab's preview: an iPhone 16 Pro Max that shows
 *
 *  - a poster of the chosen opening screen, redrawn instantly from the form
 *    (template, names, theme) — no save needed; and
 *  - on "Play live", the real guest page in a frame, via the admin's signed
 *    preview link. The template and guest name ride along as preview-only
 *    query options; everything else is the last saved version.
 *
 * Changing template drops back to the poster, so a click on a card always
 * shows something at once.
 */
export function PhonePreview({
  template,
  names,
  previewUrl,
  themeVars,
  guests,
}: {
  template: WelcomeTemplate;
  names: [string, string];
  /** Signed `pv_` link to the guest page; null until the wedding is saved once. */
  previewUrl: string | null;
  themeVars: React.CSSProperties;
  /** Guests to preview as, already formatted (templates.ts guestDisplayName). */
  guests: ReadonlyArray<{ id: string; name: string }>;
}) {
  const info = getTemplate(template);
  const [mode, setMode] = useState<'poster' | 'live'>('poster');
  const [guestId, setGuestId] = useState(SAMPLE_ID);
  const [muted, setMuted] = useState(true);
  const [replay, setReplay] = useState(0);
  const [loading, setLoading] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const guestName = guests.find((g) => g.id === guestId)?.name ?? SAMPLE_GUEST;

  // A new template (or a new guest) starts again from its poster.
  const [shownTemplate, setShownTemplate] = useState(template);
  if (shownTemplate !== template) {
    setShownTemplate(template);
    setMode('poster');
  }

  const liveSrc = useMemo(() => {
    if (!previewUrl) return null;
    const url = new URL(previewUrl);
    url.searchParams.set('template', template);
    url.searchParams.set('guest', guestName);
    if (muted) url.searchParams.set('muted', '1');
    return url.toString();
    // `muted` only seeds the first load; later toggles go over postMessage
    // so the page doesn't restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl, template, guestName, replay]);

  useEffect(() => {
    if (mode !== 'live' || !liveSrc) return;
    frameRef.current?.contentWindow?.postMessage({ type: 'wd-preview', muted }, new URL(liveSrc).origin);
  }, [muted, mode, liveSrc]);

  const startLive = () => {
    setLoading(true);
    setMode('live');
  };

  const monogram = `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();

  return (
    <section aria-label="Phone preview" className="grid gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Live preview</p>
          <p className="mt-0.5 text-sm font-semibold">
            {info.title} <span className="font-normal text-muted-foreground">· {info.tag}</span>
          </p>
        </div>
        <label className="grid gap-1 text-[11px] font-medium text-muted-foreground">
          Preview as
          <Select value={guestId} onValueChange={(v) => {
              setGuestId(v);
              if (mode === 'live') setLoading(true);
            }}>
            <SelectTrigger className="w-[220px] text-xs text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value={SAMPLE_ID}>{SAMPLE_GUEST} (sample)</SelectItem>
              {guests.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>

      <IPhoneFrame
        screen={info.screen}
        statusBar={info.statusBar}
        overlayStatusBar={mode === 'poster'}
        style={{ ...themeVars, ['--poster-bg' as string]: 'var(--bg-ivory)' }}
      >
        {mode === 'live' && liveSrc ? (
          <>
            <iframe
              key={liveSrc}
              ref={frameRef}
              src={liveSrc}
              title={`Live preview of ${info.title} as ${guestName}`}
              allow="autoplay; clipboard-write"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
              referrerPolicy="no-referrer"
              onLoad={() => {
                setLoading(false);
                frameRef.current?.contentWindow?.postMessage({ type: 'wd-preview', muted }, new URL(liveSrc).origin);
              }}
              className="block size-full border-0 bg-white"
            />
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-black/30 backdrop-blur-[2px]">
                <span className="flex items-center gap-2 rounded-full bg-white/90 px-5 py-3 text-[15px] font-medium text-neutral-800 shadow">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Opening live preview…
                </span>
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={previewUrl ? startLive : undefined}
            disabled={!previewUrl}
            aria-label={previewUrl ? `Play live preview of ${info.title}` : `${info.title} poster`}
            className="group relative block size-full cursor-pointer text-left disabled:cursor-default"
          >
            <TemplatePoster template={template} content={{ guestName, names, monogram }} />
          </button>
        )}
      </IPhoneFrame>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {mode === 'poster' ? (
          <Button type="button" onClick={startLive} disabled={!previewUrl}>
            <Play aria-hidden="true" /> Play live
          </Button>
        ) : (
          <>
            <Button type="button" variant="outline" onClick={() => { setLoading(true); setReplay((n) => n + 1); }}>
              <RotateCcw aria-hidden="true" /> Replay opening
            </Button>
            <Button type="button" variant="ghost" onClick={() => setMode('poster')}>
              <Square aria-hidden="true" /> Stop
            </Button>
          </>
        )}
        <Button
          type="button"
         
          variant="ghost"
          aria-pressed={!muted}
          onClick={() => setMuted((m) => !m)}
          title={muted ? 'Music is muted in the preview' : 'Music plays in the preview'}
        >
          {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          {muted ? 'Sound off' : 'Sound on'}
        </Button>
      </div>

      <PreviewNote mode={mode} hasLink={!!previewUrl} />
    </section>
  );
}

/** Fields the live frame can show without a save: the template and guest ride along in the URL. */
const LIVE_WITHOUT_SAVE = new Set(['welcomeTemplate']);

function PreviewNote({ mode, hasLink }: { mode: 'poster' | 'live'; hasLink: boolean }) {
  const { dirtyFields } = useFormState<UpsertWeddingInput>();
  const unsaved = Object.keys(dirtyFields).some((key) => !LIVE_WITHOUT_SAVE.has(key));

  let text: string;
  if (!hasLink) text = 'Save the wedding once to play the real invitation here.';
  else if (mode === 'poster') text = 'A still of the opening screen, updated as you edit. Play live to tap through the real invitation as this guest.';
  else if (unsaved) text = 'Live shows your last save with this template. Save to see your other changes here.';
  else text = 'The real guest page. RSVPs are switched off in previews.';

  return (
    <p
      role="status"
      className={`mx-auto max-w-[360px] text-center text-[11px] leading-relaxed ${
        mode === 'live' && unsaved ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground'
      }`}
    >
      {text}
    </p>
  );
}
