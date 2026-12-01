'use client';

import { useMemo, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { PhotoUploadZone } from './photo-upload-zone';
import { PhotoCropDialog, type CropSource } from './photo-crop-dialog';
import { CROP_TARGETS } from './crop-image';
import { useWedding, useUploadPhoto, useDeleteGalleryPhoto, useDeleteMusic } from './hooks';
import type { UpsertWeddingInput } from './schema';

/**
 * Every uploaded URL is served through the backend's /v1/media/{key} proxy
 * (see S3StorageAdapter.buildPublicUrl) — the key is whatever comes after
 * that prefix, not just the filename, so a naive "last path segment" grab
 * drops the assets/weddings/{adminId}/gallery/ part and deletes the wrong
 * object (or nothing, on a 404).
 */
function extractMediaKey(url: string): string {
  try {
    const path = new URL(url).pathname.replace(/^\/+/, '');
    return path.startsWith('v1/media/') ? path.slice('v1/media/'.length) : path;
  } catch {
    return url.substring(url.lastIndexOf('/') + 1);
  }
}

type CropSlot = keyof typeof CROP_TARGETS;

const CROP_TITLES: Record<CropSlot, string> = {
  cover: 'Frame your cover photo',
  hero: 'Frame your hero photo',
  share: 'Frame your link preview',
};

export function MediaTab() {
  const { control, watch } = useFormContext<UpsertWeddingInput>();
  const { data: wedding } = useWedding();
  const uploadPhoto = useUploadPhoto();
  const deleteGalleryPhoto = useDeleteGalleryPhoto();
  const deleteMusic = useDeleteMusic();

  const [localPreviews, setLocalPreviews] = useState<Partial<Record<'cover' | 'hero' | 'share', string>>>({});
  const [cleared, setCleared] = useState<Partial<Record<'cover' | 'hero' | 'share', boolean>>>({});
  // Cover, hero and link-preview picks go through the crop dialog before uploading.
  const [cropping, setCropping] = useState<({ slot: CropSlot } & CropSource) | null>(null);

  function startCrop(slot: CropSlot, file: File) {
    setCropping({ slot, src: URL.createObjectURL(file), fileName: file.name });
  }

  function endCrop() {
    if (cropping) URL.revokeObjectURL(cropping.src);
    setCropping(null);
  }
  // Per-slot in-flight counts — uploadPhoto is one shared mutation, so its own
  // isPending can't tell "hero is uploading" from "cover is uploading"; this
  // locks only the slot that's actually busy (a count, not a bool, since the
  // gallery can have several uploads running at once).
  const [pending, setPending] = useState<Record<'cover' | 'hero' | 'share' | 'gallery' | 'audio', number>>({
    cover: 0,
    hero: 0,
    share: 0,
    gallery: 0,
    audio: 0,
  });

  function markPending(slot: keyof typeof pending, delta: 1 | -1) {
    setPending((p) => ({ ...p, [slot]: Math.max(0, p[slot] + delta) }));
  }

  const brideName = watch('brideName');
  const groomName = watch('groomName');
  const weddingDate = watch('weddingDate');
  const musicUrl = watch('musicUrl');
  const musicType = watch('musicType');

  function handleUpload(slot: 'cover' | 'hero' | 'share', file: File) {
    setCleared((c) => ({ ...c, [slot]: false }));
    // Instant preview of the picked file while it uploads…
    const blobUrl = URL.createObjectURL(file);
    setLocalPreviews((p) => ({ ...p, [slot]: blobUrl }));
    markPending(slot, 1);
    // mutateAsync, not mutate: mutate() only runs the per-call callbacks of
    // the *latest* call, so overlapping uploads (cover + hero, several
    // gallery photos) left earlier ones' onSettled unrun and the slot stuck
    // on "Uploading…". Each mutateAsync promise settles on its own.
    uploadPhoto
      .mutateAsync({ file, purpose: slot })
      .then(
        () => toast.success('Photo uploaded!'),
        (error: Error) => toast.error(error.message)
      )
      .finally(() => {
        markPending(slot, -1);
        // …then drop it, so the slot shows what the server stored: cover
        // and hero are cropped/resized there (2400×1350, 2000×1330), and
        // the original file isn't what guests will see. useUploadPhoto has
        // already refetched the wedding by the time this runs.
        // slot is one of the fixed 'cover' | 'hero' | 'share' literals.
        // eslint-disable-next-line security/detect-object-injection
        setLocalPreviews((p) => (p[slot] === blobUrl ? { ...p, [slot]: undefined } : p));
        URL.revokeObjectURL(blobUrl);
      });
  }

  function handleClear(slot: 'cover' | 'hero' | 'share') {
    setCleared((c) => ({ ...c, [slot]: true }));
    setLocalPreviews((p) => ({ ...p, [slot]: undefined }));
  }

  const coverSrc = cleared.cover ? null : localPreviews.cover || wedding?.coverPhotoUrl;
  const heroSrc = cleared.hero ? null : localPreviews.hero || wedding?.heroPhotoUrl;
  const shareSrc = cleared.share ? null : localPreviews.share || wedding?.sharePreviewUrl;

  const previewTitle = useMemo(
    () => (brideName && groomName ? `${brideName} & ${groomName}'s Wedding` : 'Wedding Invitation'),
    [brideName, groomName]
  );
  const previewDateText = weddingDate
    ? new Date(`${weddingDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const previewDescription =
    brideName && groomName
      ? `You are cordially invited to the wedding of ${brideName} & ${groomName}${previewDateText ? ` on ${previewDateText}` : ''}. View your invitation and RSVP here.`
      : 'You are invited to celebrate our special day.';
  const guestBaseUrl = process.env.NEXT_PUBLIC_GUEST_BASE_URL || 'http://localhost:3001';
  let previewHost = guestBaseUrl;
  try {
    previewHost = new URL(guestBaseUrl).host;
  } catch {
    /* keep the raw value */
  }

  /**
   * One at a time, in the order picked, so the gallery keeps that order.
   * Each file counts down on its own, so the button always returns from
   * "Uploading…" — even when some files fail.
   */
  async function handleGalleryUpload(files: File[]) {
    if (files.length === 0) return;
    setPending((p) => ({ ...p, gallery: p.gallery + files.length }));
    let added = 0;
    for (const file of files) {
      try {
        await uploadPhoto.mutateAsync({ file, purpose: 'gallery' });
        added++;
      } catch (error) {
        toast.error(`${file.name}: ${error instanceof Error ? error.message : 'Upload failed.'}`);
      } finally {
        markPending('gallery', -1);
      }
    }
    if (added > 0) toast.success(added === 1 ? 'Photo added to the gallery.' : `${added} photos added to the gallery.`);
  }

  function handleAudioUpload(file: File) {
    markPending('audio', 1);
    uploadPhoto
      .mutateAsync({ file, purpose: 'audio' })
      .then(
        () => toast.success('Audio uploaded!'),
        (error: Error) => toast.error(error.message)
      )
      .finally(() => markPending('audio', -1));
  }

  return (
    <div className="flex flex-col gap-6">
      <PhotoCropDialog
        source={cropping}
        title={CROP_TITLES[cropping?.slot ?? 'cover']}
        target={CROP_TARGETS[cropping?.slot ?? 'cover']}
        onCancel={endCrop}
        onConfirm={(cropped) => {
          if (cropping) handleUpload(cropping.slot, cropped);
          endCrop();
        }}
      />
      <PhotoUploadZone
        label="Cover Photo"
        hint="Main banner image"
        dimHint="Any JPG, PNG or WebP — you choose the framing, saved at 2400 × 1350 (16:9)"
        aspectRatio="16 / 9"
        src={coverSrc}
        uploading={pending.cover > 0}
        onUpload={(f) => startCrop('cover', f)}
        onClear={() => handleClear('cover')}
      />
      <PhotoUploadZone
        label="Hero Photo"
        hint="Background behind couple names"
        dimHint="Any JPG, PNG or WebP — you choose the framing, saved at 2000 × 1330 (3:2)"
        aspectRatio="3 / 2"
        src={heroSrc}
        uploading={pending.hero > 0}
        onUpload={(f) => startCrop('hero', f)}
        onClear={() => handleClear('hero')}
      />

      {/* Link preview image (og:image for WhatsApp / Facebook) */}
      <div className="rounded-xl border bg-card p-5">
        <div className="mb-3.5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold">Link Preview Image</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              The thumbnail WhatsApp, Facebook and Viber show when a guest receives their invitation link
            </p>
          </div>
          {shareSrc && (
            <div className="flex shrink-0 gap-2">
              <Button variant="secondary" size="sm" disabled={pending.share > 0} asChild>
                <label className="cursor-pointer">
                  <Upload className="size-3.5" />
                  {pending.share > 0 ? 'Uploading…' : 'Replace'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={pending.share > 0}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) startCrop('share', f);
                    }}
                  />
                </label>
              </Button>
              <Button variant="destructive" size="icon-sm" onClick={() => handleClear('share')} title="Remove">
                <X className="size-3.5" />
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
          <div>
            {shareSrc ? (
              <div className="relative overflow-hidden rounded-lg border" style={{ aspectRatio: '1200 / 630' }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- remote/blob preview URL */}
                <img src={shareSrc} alt="Link preview" className="block size-full object-cover" />
                {pending.share > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-[12px] font-medium text-white">
                    Uploading…
                  </div>
                )}
              </div>
            ) : (
              <label className={pending.share > 0 ? 'block cursor-not-allowed' : 'block cursor-pointer'}>
                <div
                  className="flex flex-col items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-input bg-muted text-muted-foreground"
                  style={{ aspectRatio: '1200 / 630' }}
                >
                  <div className="flex size-11 items-center justify-center rounded-full bg-card">
                    <Upload className="size-5 opacity-50" />
                  </div>
                  <div className="px-4 text-center">
                    <p className="text-[13px] font-medium">
                      {pending.share > 0 ? 'Uploading…' : 'Click to upload a preview image'}
                    </p>
                    <p className="text-[11px] opacity-60">Any JPG, PNG or WebP — you choose the framing, saved at 1200 × 630</p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={pending.share > 0}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) startCrop('share', f);
                  }}
                />
              </label>
            )}
            <p className="mt-2.5 flex gap-1 text-[11px] text-muted-foreground">
              <span className="opacity-50">💡</span>
              <span>
                Best results with a wide 1200 × 630 image. Anything else is centre-cropped to that shape and compressed
                under 300 KB — WhatsApp silently ignores previews larger than that.
              </span>
            </p>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              How guests will see it
            </p>
            <div className="rounded-xl bg-[#0b141a] p-3.5">
              <div className="ml-auto max-w-80 rounded-tl-[10px] rounded-tr-[10px] rounded-br-[10px] rounded-bl-[2px] bg-[#005c4b] p-1 shadow">
                <div className="overflow-hidden rounded-lg bg-black/20">
                  {shareSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote/blob preview URL
                    <img src={shareSrc} alt="" style={{ aspectRatio: '1200 / 630' }} className="block w-full object-cover" />
                  ) : (
                    <div
                      style={{ aspectRatio: '1200 / 630' }}
                      className="flex items-center justify-center bg-white/5 px-3 text-center text-[11px] text-white/40"
                    >
                      No image yet — guests see a text-only card
                    </div>
                  )}
                  <div className="p-2.5">
                    <p className="m-0 text-[12.5px] leading-tight font-semibold text-[#e9edef]">{previewTitle}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[#e9edef]/65">{previewDescription}</p>
                    <p className="mt-1 text-[11px] text-[#e9edef]/45">{previewHost}</p>
                  </div>
                </div>
                <p className="mx-2 mt-1.5 mb-1 text-xs leading-snug break-all text-[#e9edef]">{guestBaseUrl}/invite/…</p>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-muted-foreground">
              WhatsApp caches a preview per link. Guests who were already sent their link may keep seeing the old card —
              regenerate that guest&apos;s token to force a fresh one.
            </p>
          </div>
        </div>
      </div>

      {/* Background music */}
      <div className="rounded-xl border bg-card p-5">
        <h2 className="mb-4 text-[15px] font-semibold">Background Music</h2>
        <div className="mb-3 flex gap-3">
          <Controller
            control={control}
            name="musicType"
            render={({ field }) => (
              <>
                <Button type="button" size="sm" variant={field.value === 'SPOTIFY' ? 'default' : 'secondary'} onClick={() => field.onChange('SPOTIFY')}>
                  Spotify URL
                </Button>
                <Button type="button" size="sm" variant={field.value === 'UPLOAD' ? 'default' : 'secondary'} onClick={() => field.onChange('UPLOAD')}>
                  Upload MP3
                </Button>
              </>
            )}
          />
        </div>

        {musicType === 'UPLOAD' ? (
          <div className="flex items-center gap-3">
            {musicUrl ? (
              <>
                <audio src={musicUrl} controls className="h-10 flex-1" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  title="Remove Audio"
                  onClick={() =>
                    deleteMusic.mutate(undefined, {
                      onSuccess: () => toast.success('Audio removed'),
                      onError: (error) => toast.error(error.message),
                    })
                  }
                >
                  <X className="size-4" />
                </Button>
              </>
            ) : (
              <Button variant="secondary" disabled={pending.audio > 0} asChild>
                <label className="cursor-pointer">
                  <Upload className="size-4" />
                  {pending.audio > 0 ? 'Uploading…' : 'Select MP3 File'}
                  <input
                    type="file"
                    accept="audio/mpeg,audio/ogg"
                    className="hidden"
                    disabled={pending.audio > 0}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) handleAudioUpload(f);
                    }}
                  />
                </label>
              </Button>
            )}
          </div>
        ) : (
          <Field>
            <FieldLabel className="sr-only">Spotify URL</FieldLabel>
            <Controller
              control={control}
              name="musicUrl"
              render={({ field }) => (
                <Input value={field.value ?? ''} onChange={field.onChange} placeholder="https://open.spotify.com/track/…" />
              )}
            />
          </Field>
        )}
      </div>

      {/* Gallery */}
      <div className="rounded-xl border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">Love Story Gallery</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Upload photos for the flip-book gallery</p>
          </div>
          <Button variant="secondary" size="sm" disabled={pending.gallery > 0} asChild>
            <label className="cursor-pointer">
              <Upload className="size-3.5" />
              {pending.gallery > 0 ? 'Uploading…' : 'Add Photos'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={pending.gallery > 0}
                onChange={(e) => {
                  // Copy first: input.files is live, so clearing the value
                  // (to allow re-picking the same files) empties it too —
                  // reading it afterwards uploaded nothing.
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = '';
                  void handleGalleryUpload(files);
                }}
              />
            </label>
          </Button>
        </div>

        {wedding?.galleryUrls && wedding.galleryUrls.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {wedding.galleryUrls.map((url, i) => (
              <div key={url} className="relative aspect-square overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote gallery photo URL */}
                <img src={url} alt={`Gallery photo ${i + 1}`} className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove gallery photo ${i + 1}`}
                  onClick={() =>
                    // mutateAsync so every click reports its own failure (see handleUpload).
                    deleteGalleryPhoto
                      .mutateAsync(extractMediaKey(url))
                      .catch((error: Error) => toast.error(error.message))
                  }
                  className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="text-[13px] text-muted-foreground">No gallery photos uploaded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
