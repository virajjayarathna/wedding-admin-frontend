import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteGalleryPhoto } from './api';

describe('deleteGalleryPhoto', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends the key as an encoded query param, not a path segment', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await deleteGalleryPhoto('assets/weddings/admin1/gallery/1796109257154-x7ku3p.jpg');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/proxy/admin/wedding/gallery?key=assets%2Fweddings%2Fadmin1%2Fgallery%2F1796109257154-x7ku3p.jpg',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
