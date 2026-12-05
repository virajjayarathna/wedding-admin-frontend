import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api-fetch';
import type { WeddingDetails, RsvpSummary } from '@/lib/types';
import type { UpsertWeddingInput, TimelineEvent } from './schema';

const BASE = 'admin/wedding';

/** yyyy-mm-dd (or already-ISO) -> a full ISO datetime string the backend's z.string().datetime() accepts. */
function toIsoDateTime(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  if (value.includes('T')) return value;
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

export async function getWedding(): Promise<WeddingDetails | null> {
  try {
    return await apiGet<WeddingDetails>(BASE);
  } catch {
    return null;
  }
}

export function upsertWedding(input: UpsertWeddingInput): Promise<WeddingDetails> {
  return apiPut<WeddingDetails>(BASE, {
    ...input,
    weddingDate: toIsoDateTime(input.weddingDate),
    rsvpDeadline: toIsoDateTime(input.rsvpDeadline),
  });
}

export function updateTimeline(timeline: TimelineEvent[]): Promise<WeddingDetails> {
  return apiPatch<WeddingDetails>(`${BASE}/timeline`, { timeline });
}

export function togglePublish(): Promise<WeddingDetails> {
  return apiPatch<WeddingDetails>(`${BASE}/publish`);
}

export function deleteGalleryPhoto(key: string): Promise<void> {
  // Query param, not a path segment: the key contains "/" and an encoded
  // %2F does not survive every hop (the BFF proxy, some reverse proxies).
  return apiDelete<void>(`${BASE}/gallery?key=${encodeURIComponent(key)}`);
}

export async function uploadPhoto(file: File, purpose: string): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('purpose', purpose);
  return apiPost<{ url: string }>(`${BASE}/upload`, formData);
}

export function deleteCustomPdf(): Promise<void> {
  return apiDelete<void>(`${BASE}/pdf`);
}

export function deleteMusic(): Promise<void> {
  return apiDelete<void>(`${BASE}/music`);
}

export function getRsvpSummary(): Promise<RsvpSummary | null> {
  return apiGet<RsvpSummary>('admin/guests/rsvp-summary').catch(() => null);
}

export interface PreviewToken {
  token: string;
  expiresAt: string;
}

/** Short-lived signed token that opens the invite page even while unpublished. */
export function getPreviewToken(): Promise<PreviewToken> {
  return apiGet<PreviewToken>(`${BASE}/preview-token`);
}
