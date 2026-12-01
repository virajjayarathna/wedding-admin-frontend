'use client';

import { useState } from 'react';
import { Upload, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PhotoUploadZoneProps {
  label: string;
  hint: string;
  dimHint?: string;
  aspectRatio: string;
  src: string | null | undefined;
  uploading: boolean;
  onUpload: (file: File) => void;
  onClear: () => void;
  accept?: string;
}

/**
 * Upload zone / uploaded-preview chrome shared by the cover, hero and logo
 * photo slots in the Media tab — each just supplies its own aspect ratio and
 * current image.
 */
export function PhotoUploadZone({
  label,
  hint,
  dimHint,
  aspectRatio,
  src,
  uploading,
  onUpload,
  onClear,
  accept = 'image/jpeg,image/png,image/webp',
}: PhotoUploadZoneProps) {
  // Remember which URL failed, not just "something failed": a later src
  // (the server's resized copy, a retry) must get its own chance to load.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const hasPhoto = !!src && src !== brokenSrc;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
    e.target.value = '';
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-3.5 flex items-start justify-between">
        <div>
          <h2 className="text-[15px] font-semibold">{label}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
        </div>
        {hasPhoto && (
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" size="sm" disabled={uploading} asChild>
              <label className="cursor-pointer">
                <Upload className="size-3.5" />
                {uploading ? 'Uploading…' : 'Replace'}
                <input type="file" accept={accept} className="hidden" onChange={handleFileChange} disabled={uploading} />
              </label>
            </Button>
            <Button variant="destructive" size="icon-sm" onClick={onClear} title="Remove">
              <X className="size-3.5" />
            </Button>
          </div>
        )}
      </div>

      {hasPhoto ? (
        <div className="relative overflow-hidden rounded-lg" style={{ aspectRatio }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- remote/blob preview URL, not optimizable by next/image */}
          <img src={src} alt={label} onError={() => setBrokenSrc(src ?? null)} className="block size-full object-cover" />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/55 to-transparent p-3.5">
            <span className="flex items-center gap-1.5 text-[11px] text-white/85">
              <CheckCircle className="size-3" />
              Uploaded
            </span>
          </div>
        </div>
      ) : (
        <label className="block cursor-pointer">
          <div
            className="flex flex-col items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-input bg-muted text-muted-foreground"
            style={{ aspectRatio }}
          >
            <div className="flex size-12 items-center justify-center rounded-full bg-card">
              <Upload className="size-5.5 opacity-50" />
            </div>
            <div className="text-center">
              <p className="text-[13px] font-medium">Click to upload {label.toLowerCase()}</p>
              <p className="text-[11px] opacity-60">JPG, PNG or WebP · Max 10 MB</p>
            </div>
          </div>
          <input type="file" accept={accept} className="hidden" onChange={handleFileChange} disabled={uploading} />
        </label>
      )}

      {dimHint && (
        <p className="mt-2.5 flex items-center gap-1 text-[11px] text-muted-foreground">
          <span className="opacity-50">💡</span> {dimHint}
        </p>
      )}
    </div>
  );
}
