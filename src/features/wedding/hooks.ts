import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from './api';
import type { UpsertWeddingInput, TimelineEvent } from './schema';

const weddingKey = ['wedding'] as const;
const rsvpSummaryKey = ['guests', 'rsvp-summary'] as const;

export function useWedding() {
  return useQuery({ queryKey: weddingKey, queryFn: api.getWedding });
}

export function useRsvpSummary() {
  return useQuery({ queryKey: rsvpSummaryKey, queryFn: api.getRsvpSummary });
}

export function useUpsertWedding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertWeddingInput) => api.upsertWedding(input),
    onSuccess: (data) => queryClient.setQueryData(weddingKey, data),
  });
}

export function useUpdateTimeline() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (timeline: TimelineEvent[]) => api.updateTimeline(timeline),
    onSuccess: (data) => queryClient.setQueryData(weddingKey, data),
  });
}

export function useTogglePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.togglePublish,
    onSuccess: (data) => queryClient.setQueryData(weddingKey, data),
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, purpose }: { file: File; purpose: string }) => api.uploadPhoto(file, purpose),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: weddingKey }),
  });
}

export function useDeleteGalleryPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => api.deleteGalleryPhoto(key),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: weddingKey }),
  });
}

export function useDeleteCustomPdf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteCustomPdf,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: weddingKey }),
  });
}

export function useDeleteMusic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteMusic,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: weddingKey }),
  });
}

const GUEST_BASE_URL = process.env.NEXT_PUBLIC_GUEST_BASE_URL || 'http://localhost:3001';

// Tokens live 2h on the backend; refreshing every 30 min keeps the link
// valid for at least 90 min after any click.
const PREVIEW_TOKEN_REFRESH_MS = 30 * 60 * 1000;

/**
 * Private preview URL for the admin's own invite page. Signed and
 * short-lived, so it works before publishing — unlike the public
 * `/invite/<slug>` link, which only resolves once the wedding is published.
 */
export function usePreviewUrl(enabled: boolean): string | null {
  const { data } = useQuery({
    queryKey: ['wedding-preview-token'],
    queryFn: api.getPreviewToken,
    enabled,
    staleTime: PREVIEW_TOKEN_REFRESH_MS,
    refetchInterval: PREVIEW_TOKEN_REFRESH_MS,
  });
  return data ? `${GUEST_BASE_URL}/invite/${data.token}` : null;
}

export function publicInviteUrl(slug: string): string {
  return `${GUEST_BASE_URL}/invite/${slug}`;
}
