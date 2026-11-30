'use client';

import { useMemo, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { PhotoUploadZone } from './photo-upload-zone';
import { useWedding, useUploadPhoto, useDeleteGalleryPhoto, useDeleteMusic } from './hooks';
import type { UpsertWeddingInput } from './schema';

const SHARE_W = 1200;
const SHARE_H = 630;
const SHARE_MAX_BYTES = 300 * 1024;

function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file couldn't be read as an image."));
    };
    img.src = url;
  });
}

/**
 * Centre-crop `file` to 1200x630 and re-encode as JPEG, stepping the quality
 * down until it fits under SHARE_MAX_BYTES — WhatsApp/Facebook/Viber drop
 * oversized or oddly-shaped og:image files, so the stored file must already
 * be something those scrapers will accept.
 */
async function normaliseSharePreview(file: File): Promise<File> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const scale = Math.max(SHARE_W / img.naturalWidth, SHARE_H / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  ctx.drawImage(img, (SHARE_W - drawW) / 2, (SHARE_H - drawH) / 2, drawW, drawH);

  let blob: Blob | null = null;
  for (let quality = 0.88; quality >= 0.5; quality -= 0.08) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size <= SHARE_MAX_BYTES) break;
  }
  return blob ? new File([blob], 'link-preview.jpg', { type: 'image/jpeg', lastModified: Date.now() }) : file;
}

export function MediaTab() {
  const { control, watch } = useFormContext<UpsertWeddingInput>();
  const { data: wedding } = useWedding();
  const uploadPhoto = useUploadPhoto();
  const deleteGalleryPhoto = useDeleteGalleryPhoto();
  const deleteMusic = useDeleteMusic();

  const [localPreviews, setLocalPreviews] = useState<Partial<Record<'cover' | 'hero' | 'share', string>>>({});
  const [cleared, setCleared] = useState<Partial<Record<'cover' | 'hero' | 'share', boolean>>>({});

  const brideName = watch('brideName');
  const groomName = watch('groomName');
  const weddingDate = watch('weddingDate');
  const musicUrl = watch('musicUrl');
  const musicType = watch('musicType');

  function handleUpload(slot: 'cover' | 'hero' | 'share', file: File) {
    setCleared((c) => ({ ...c, [slot]: false }));
    setLocalPreviews((p) => ({ ...p, [slot]: URL.createObjectURL(file) }));
    uploadPhoto.mutate(
      { file, purpose: slot },
      { onSuccess: () => toast.success('Photo uploaded!'), onError: (error) => toast.error(error.message) }
    );
  }

  async function handleShareUpload(file: File) {
    try {
      const normalised = await normaliseSharePreview(file);
      handleUpload('share', normalised);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not process that image.');
    }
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

  function handleAudioUpload(file: File) {
    uploadPhoto.mutate(
      { file, purpose: 'audio' },
      {
        onSuccess: () => toast.success('Audio uploaded!'),
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PhotoUploadZone
        label="Cover Photo"
        hint="Main banner image"
        dimHint="Recommended: 2400 × 1350 px (16:9) — looks sharp on all screens"
        aspectRatio="16 / 9"
        src={coverSrc}
        uploading={uploadPhoto.isPending}
        onUpload={(f) => handleUpload('cover', f)}
        onClear={() => handleClear('cover')}
      />
      <PhotoUploadZone
        label="Hero Photo"
        hint="Background behind couple names"
        dimHint="Recommended: 2000 × 1330 px (3:2) — will auto-crop for mobile"
        aspectRatio="3 / 2"
        src={heroSrc}
        uploading={uploadPhoto.isPending}
        onUpload={(f) => handleUpload('hero', f)}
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
              <Button variant="secondary" size="sm" disabled={uploadPhoto.isPending} asChild>
                <label className="cursor-pointer">
                  <Upload className="size-3.5" />
                  Replace
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) handleShareUpload(f);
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
              </div>
            ) : (
              <label className="block cursor-pointer">
                <div
                  className="flex flex-col items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-input bg-muted text-muted-foreground"
                  style={{ aspectRatio: '1200 / 630' }}
                >
                  <div className="flex size-11 items-center justify-center rounded-full bg-card">
                    <Upload className="size-5 opacity-50" />
                  </div>
                  <div className="px-4 text-center">
                    <p className="text-[13px] font-medium">Click to upload a preview image</p>
                    <p className="text-[11px] opacity-60">Any JPG, PNG or WebP — cropped to 1200 × 630 automatically</p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) handleShareUpload(f);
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
              <Button variant="secondary" asChild>
                <label className="cursor-pointer">
                  <Upload className="size-4" />
                  Select MP3 File
                  <input
                    type="file"
                    accept="audio/mpeg,audio/ogg"
                    className="hidden"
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
          <Button variant="secondary" size="sm" disabled={uploadPhoto.isPending} asChild>
            <label className="cursor-pointer">
              <Upload className="size-3.5" />
              Add Photos
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  e.target.value = '';
                  if (!files) return;
                  Array.from(files).forEach((file) =>
                    uploadPhoto.mutate(
                      { file, purpose: 'gallery' },
                      { onError: (error) => toast.error(error.message) }
                    )
                  );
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
                  onClick={() =>
                    deleteGalleryPhoto.mutate(url.split('.com/')[1] || url.substring(url.lastIndexOf('/') + 1), {
                      onError: (error) => toast.error(error.message),
                    })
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
