import { apiDelete, apiGet, apiGetEnvelope, apiPatch, apiPost } from '@/lib/api-fetch';
import type { Guest, RsvpSummary, WhatsAppLinkData } from '@/lib/types';
import type { GuestFormValues } from './schema';

export interface ListGuestsParams {
  search?: string;
  rsvpStatus?: string;
}

export async function listGuests(params: ListGuestsParams): Promise<{ guests: Guest[]; total: number }> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.rsvpStatus) query.set('rsvpStatus', params.rsvpStatus);

  const envelope = await apiGetEnvelope<Guest[]>(`admin/guests?${query.toString()}`);
  return { guests: envelope.data, total: envelope.total ?? envelope.data.length };
}

function toPayload(values: Partial<GuestFormValues>) {
  return {
    ...values,
    firstRsvpContactId: values.firstRsvpContactId || undefined,
    secondRsvpContactId: values.secondRsvpContactId || undefined,
    attendingCount: values.rsvpStatus === 'ATTENDING' ? values.attendingCount : undefined,
  };
}

export function createGuest(values: GuestFormValues): Promise<Guest> {
  return apiPost<Guest>('admin/guests', toPayload(values));
}

export function updateGuest(id: string, values: Partial<GuestFormValues>): Promise<Guest> {
  return apiPatch<Guest>(`admin/guests/${id}`, toPayload(values));
}

export function updateGuestSent(id: string, sent: boolean): Promise<Guest> {
  return apiPatch<Guest>(`admin/guests/${id}`, { sent });
}

export function deleteGuest(id: string): Promise<void> {
  return apiDelete<void>(`admin/guests/${id}`);
}

export function regenerateToken(id: string): Promise<{ token: string }> {
  return apiPost<{ token: string }>(`admin/guests/${id}/regenerate-token`, undefined);
}

export function getWhatsAppLink(id: string): Promise<WhatsAppLinkData> {
  return apiGet<WhatsAppLinkData>(`admin/guests/${id}/whatsapp-link`);
}

export function getRsvpSummary(): Promise<RsvpSummary> {
  return apiGet<RsvpSummary>('admin/guests/rsvp-summary');
}

export function bulkImportCsv(csv: string): Promise<{ created: number }> {
  return apiPost<{ created: number }>('admin/guests/bulk', { csv });
}
