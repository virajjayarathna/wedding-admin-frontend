import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { Admin } from '@/lib/types';
import * as api from './api';
import type { ListAdminsParams } from './api';
import type { CreateAdminInput, UpdateAdminInput, SubscriptionInput, ResetPasswordInput } from './schema';

export function useDashboard() {
  return useQuery({ queryKey: ['superadmin', 'dashboard'], queryFn: api.getDashboard });
}

export function useAdmins(params: ListAdminsParams) {
  return useQuery({
    queryKey: ['superadmin', 'admins', params],
    queryFn: () => api.listAdmins(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdmin(id: string) {
  return useQuery({ queryKey: ['superadmin', 'admins', id], queryFn: () => api.getAdmin(id), enabled: !!id });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAdminInput) => api.createAdmin(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superadmin', 'admins'] }),
  });
}

// PATCH endpoints return only the columns they touched (no createdAt, no
// wedding), so merge into the cached detail instead of replacing it —
// replacing left the page rendering `new Date(undefined)`.
function mergeAdminDetail(queryClient: QueryClient, id: string, patch: Partial<Admin>) {
  queryClient.setQueryData<Admin>(['superadmin', 'admins', id], (prev) => (prev ? { ...prev, ...patch } : prev));
}

export function useUpdateAdmin(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateAdminInput) => api.updateAdmin(id, input),
    onSuccess: (data) => {
      mergeAdminDetail(queryClient, id, data);
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'admins'], exact: false });
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteAdmin(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superadmin', 'admins'] }),
  });
}

export function useUpdateSubscription(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SubscriptionInput) => api.updateSubscription(id, input),
    onSuccess: (data) => {
      mergeAdminDetail(queryClient, id, data);
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'admins'], exact: false });
    },
  });
}

export function useResetAdminPassword(id: string) {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => api.resetAdminPassword(id, input),
  });
}
