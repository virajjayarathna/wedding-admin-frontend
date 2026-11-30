import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from './api';
import type { ListGuestsParams } from './api';
import type { GuestFormValues } from './schema';

const guestsKey = (params: ListGuestsParams) => ['guests', params] as const;

export function useGuests(params: ListGuestsParams) {
  return useQuery({ queryKey: guestsKey(params), queryFn: () => api.listGuests(params) });
}

function useInvalidateGuests() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['guests'] });
}

export function useCreateGuest() {
  const invalidate = useInvalidateGuests();
  return useMutation({
    mutationFn: (values: GuestFormValues) => api.createGuest(values),
    onSuccess: invalidate,
  });
}

export function useUpdateGuest(id: string) {
  const invalidate = useInvalidateGuests();
  return useMutation({
    mutationFn: (values: Partial<GuestFormValues>) => api.updateGuest(id, values),
    onSuccess: invalidate,
  });
}

export function useDeleteGuest() {
  const invalidate = useInvalidateGuests();
  return useMutation({
    mutationFn: (id: string) => api.deleteGuest(id),
    onSuccess: invalidate,
  });
}

export function useToggleGuestSent() {
  const invalidate = useInvalidateGuests();
  return useMutation({
    mutationFn: ({ id, sent }: { id: string; sent: boolean }) => api.updateGuestSent(id, sent),
    onSuccess: invalidate,
  });
}

export function useRegenerateToken() {
  return useMutation({ mutationFn: (id: string) => api.regenerateToken(id) });
}

export function useWhatsAppLink() {
  return useMutation({ mutationFn: (id: string) => api.getWhatsAppLink(id) });
}

export function useBulkImportCsv() {
  const invalidate = useInvalidateGuests();
  return useMutation({
    mutationFn: (csv: string) => api.bulkImportCsv(csv),
    onSuccess: invalidate,
  });
}
