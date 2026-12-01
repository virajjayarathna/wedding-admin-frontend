/** A rectangle in the source image's natural pixels (react-easy-crop's croppedAreaPixels). */
export interface PixelArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CropTarget {
  width: number;
  height: number;
  /** Step JPEG quality down until the file fits (link-preview scrapers drop big images). */
  maxBytes?: number;
}

/** Fixed output size per photo slot. cover/hero must match the backend's RESIZE_TARGETS. */
export const CROP_TARGETS = {
  cover: { width: 2400, height: 1350 }, // 16:9
  hero: { width: 2000, height: 1330 }, // 3:2
  // og:image for WhatsApp / Facebook / Viber: exactly 1200x630, small JPEG.
  share: { width: 1200, height: 630, maxBytes: 300 * 1024 },
} as const satisfies Record<string, CropTarget>;

/**
 * True when the chosen area has fewer pixels than the output needs, so it
 * will be stretched and look soft. 10% slack so a near-miss doesn't nag.
 */
export function isLowResolution(area: PixelArea, target: CropTarget): boolean {
  return area.width < target.width * 0.9 || area.height < target.height * 0.9;
}

/** Clamp the area to the image bounds (rounding can push it a pixel out). */
export function clampArea(area: PixelArea, imageWidth: number, imageHeight: number): PixelArea {
  const x = Math.max(0, Math.min(Math.round(area.x), imageWidth - 1));
  const y = Math.max(0, Math.min(Math.round(area.y), imageHeight - 1));
  return {
    x,
    y,
    width: Math.max(1, Math.min(Math.round(area.width), imageWidth - x)),
    height: Math.max(1, Math.min(Math.round(area.height), imageHeight - y)),
  };
}

/** 0.92 when there is no size cap; otherwise 0.92 down to 0.5, tried in order. */
export function jpegQualitySteps(maxBytes?: number): number[] {
  if (!maxBytes) return [0.92];
  const steps: number[] = [];
  for (let q = 92; q >= 50; q -= 6) steps.push(q / 100);
  return steps;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file couldn't be read as an image."));
    img.src = src;
  });
}

/**
 * Cut `area` out of the image at `src` and render it at exactly
 * target.width × target.height as a JPEG File, so the server receives the
 * framing the admin chose (its own centre-crop then has nothing to remove).
 */
export async function cropToFile(src: string, area: PixelArea, target: CropTarget, name: string): Promise<File> {
  const img = await loadImage(src);
  const { x, y, width, height } = clampArea(area, img.naturalWidth, img.naturalHeight);

  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not crop this image.');

  ctx.fillStyle = '#ffffff'; // PNG transparency → white, not black, in JPEG
  ctx.fillRect(0, 0, target.width, target.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, width, height, 0, 0, target.width, target.height);

  let blob: Blob | null = null;
  for (const quality of jpegQualitySteps(target.maxBytes)) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || !target.maxBytes || blob.size <= target.maxBytes) break;
  }
  if (!blob) throw new Error('Your browser could not crop this image.');

  const base = name.replace(/\.[^.]+$/, '') || 'photo';
  return new File([blob], `${base}-cropped.jpg`, { type: 'image/jpeg' });
}
