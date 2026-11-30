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

export function useDeleteMusic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteMusic,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: weddingKey }),
  });
}
