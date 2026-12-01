import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PhotoCropDialog } from './photo-crop-dialog';
import { CROP_TARGETS } from './crop-image';

const source = { src: 'blob:http://localhost/photo', fileName: 'mustang.jpg' };

function renderDialog(overrides: Partial<Parameters<typeof PhotoCropDialog>[0]> = {}) {
  const props = {
    source,
    title: 'Frame your cover photo',
    target: CROP_TARGETS.cover,
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
    ...overrides,
  };
  render(<PhotoCropDialog {...props} />);
  return props;
}

describe('PhotoCropDialog', () => {
  it('is closed when there is no picked image', () => {
    renderDialog({ source: null });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows the photo, the output size and zoom controls', () => {
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Frame your cover photo' })).toBeTruthy();
    expect(screen.getByText(/Saved at 2400 × 1350/)).toBeTruthy();
    // react-easy-crop renders the photo with alt="" (decorative to AT).
    expect(screen.getByRole('dialog').querySelector('img')?.getAttribute('src')).toBe(source.src);
    expect(screen.getByRole('slider', { name: 'Zoom' })).toBeTruthy();
  });

  it('zooms with the buttons and stops at the minimum', async () => {
    renderDialog();
    const slider = screen.getByRole('slider', { name: 'Zoom' }) as HTMLInputElement;
    const zoomOut = screen.getByRole('button', { name: 'Zoom out' });
    expect((zoomOut as HTMLButtonElement).disabled).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(Number(slider.value)).toBeCloseTo(1.2);
    expect((zoomOut as HTMLButtonElement).disabled).toBe(false);
  });

  it('cancels without uploading', async () => {
    const props = renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(props.onCancel).toHaveBeenCalled();
    expect(props.onConfirm).not.toHaveBeenCalled();
  });
});
