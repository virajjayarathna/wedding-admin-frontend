'use client';

import { useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { ZoomIn, ZoomOut, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cropToFile, isLowResolution, type CropTarget } from './crop-image';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

export interface CropSource {
  /** Object URL of the picked file — created and revoked by the caller. */
  src: string;
  fileName: string;
}

interface PhotoCropDialogProps {
  /** The picked image; the dialog is open while this is set. */
  source: CropSource | null;
  title: string;
  target: CropTarget;
  onCancel: () => void;
  onConfirm: (cropped: File) => void;
}

/**
 * Lets the admin frame a cover/hero photo before it is uploaded: drag to
 * move, slider/scroll/pinch to zoom, inside a frame of the slot's exact
 * aspect ratio. The chosen area is rendered client-side at the slot's output
 * size, so the server-side centre-crop no longer decides what's kept.
 */
export function PhotoCropDialog({ source, title, target, onCancel, onConfirm }: PhotoCropDialogProps) {
  return (
    <Dialog open={!!source} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Drag to position, and zoom to choose what fits. Saved at {target.width} × {target.height}.
          </DialogDescription>
        </DialogHeader>
        {source && (
          // Keyed by the object URL so a new file starts from a fresh crop.
          <CropEditor
            key={source.src}
            src={source.src}
            fileName={source.fileName}
            target={target}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CropEditor({
  src,
  fileName,
  target,
  onCancel,
  onConfirm,
}: {
  src: string;
  fileName: string;
  target: CropTarget;
  onCancel: () => void;
  onConfirm: (cropped: File) => void;
}) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!area) return;
    setSaving(true);
    setError(null);
    try {
      onConfirm(await cropToFile(src, area, target, fileName));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not crop this image.');
      setSaving(false);
    }
  }

  const lowRes = area ? isLowResolution(area, target) : false;
  const step = (delta: number) => setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(z + delta).toFixed(2))));

  return (
    <>
      <div className="relative w-full overflow-hidden rounded-lg bg-black" style={{ height: 'min(60vh, 420px)' }}>
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={target.width / target.height}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
          showGrid
        />
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="icon" aria-label="Zoom out" onClick={() => step(-0.2)} disabled={zoom <= MIN_ZOOM}>
          <ZoomOut className="size-4" />
        </Button>
        <input
          type="range"
          aria-label="Zoom"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="h-11 flex-1 accent-primary"
        />
        <Button type="button" variant="ghost" size="icon" aria-label="Zoom in" onClick={() => step(0.2)} disabled={zoom >= MAX_ZOOM}>
          <ZoomIn className="size-4" />
        </Button>
      </div>

      {lowRes && area && (
        <p className="flex items-start gap-1.5 text-xs text-warning">
          <AlertTriangle className="mt-px size-3.5 shrink-0" />
          This area is only {Math.round(area.width)} × {Math.round(area.height)} px, so it will look soft at {target.width} ×{' '}
          {target.height}. Zoom out or use a larger photo.
        </p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="button" onClick={handleConfirm} disabled={!area || saving}>
          {saving ? 'Cropping…' : 'Use this crop'}
        </Button>
      </DialogFooter>
    </>
  );
}
