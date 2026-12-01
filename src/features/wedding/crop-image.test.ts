import { describe, expect, it } from 'vitest';
import { CROP_TARGETS, clampArea, isLowResolution, jpegQualitySteps } from './crop-image';

describe('CROP_TARGETS', () => {
  it('matches the backend RESIZE_TARGETS so the server crop is a no-op', () => {
    expect(CROP_TARGETS.cover).toEqual({ width: 2400, height: 1350 });
    expect(CROP_TARGETS.hero).toEqual({ width: 2000, height: 1330 });
  });

  it('keeps the link preview at the 1200x630 / 300 KB that scrapers accept', () => {
    expect(CROP_TARGETS.share).toEqual({ width: 1200, height: 630, maxBytes: 300 * 1024 });
  });
});

describe('jpegQualitySteps', () => {
  it('uses one high-quality pass when there is no size cap', () => {
    expect(jpegQualitySteps()).toEqual([0.92]);
  });

  it('steps down to 0.5 when the file must fit a size cap', () => {
    const steps = jpegQualitySteps(300 * 1024);
    expect(steps[0]).toBe(0.92);
    expect(steps.at(-1)).toBe(0.5);
    expect(steps).toEqual([...steps].sort((a, b) => b - a));
  });
});

describe('isLowResolution', () => {
  const target = CROP_TARGETS.cover;

  it('is false when the area has at least the output pixels', () => {
    expect(isLowResolution({ x: 0, y: 0, width: 3000, height: 1688 }, target)).toBe(false);
  });

  it('tolerates a near miss (within 10%)', () => {
    expect(isLowResolution({ x: 0, y: 0, width: 2200, height: 1238 }, target)).toBe(false);
  });

  it('is true when zoomed into a small region', () => {
    expect(isLowResolution({ x: 0, y: 0, width: 800, height: 450 }, target)).toBe(true);
  });
});

describe('clampArea', () => {
  it('rounds and keeps the area inside the image', () => {
    expect(clampArea({ x: -0.4, y: 10.6, width: 1000.7, height: 600.2 }, 1000, 600)).toEqual({
      x: 0,
      y: 11,
      width: 1000,
      height: 589,
    });
  });

  it('never returns an empty area', () => {
    expect(clampArea({ x: 2000, y: 2000, width: 10, height: 10 }, 1000, 600)).toEqual({ x: 999, y: 599, width: 1, height: 1 });
  });
});
