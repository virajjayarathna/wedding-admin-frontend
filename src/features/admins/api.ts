import { apiDelete, apiGet, apiGetEnvelope, apiPatch, apiPost } from '@/lib/api-fetch';
import type { Admin, SuperAdminDashboard } from '@/lib/types';
import type { CreateAdminInput, UpdateAdminInput, SubscriptionInput, ResetPasswordInput } from './schema';

export function getDashboard(): Promise<SuperAdminDashboard> {
  return apiGet<SuperAdminDashboard>('superadmin/dashboard');
}

export interface ListAdminsParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface ListAdminsResult {
  admins: Admin[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export async function listAdmins(params: ListAdminsParams): Promise<ListAdminsResult> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);

  const envelope = await apiGetEnvelope<Admin[]>(`superadmin/admins?${query.toString()}`);
  return {
    admins: envelope.data,
    total: envelope.meta?.total ?? envelope.data.length,
    page: envelope.meta?.page ?? 1,
    limit: envelope.meta?.limit ?? envelope.data.length,
    pages: envelope.meta?.pages ?? 1,
  };
}

export function getAdmin(id: string): Promise<Admin> {
  return apiGet<Admin>(`superadmin/admins/${id}`);
}

export function createAdmin(input: CreateAdminInput): Promise<Admin> {
  return apiPost<Admin>('superadmin/admins', input);
}

export function updateAdmin(id: string, input: UpdateAdminInput): Promise<Admin> {
  return apiPatch<Admin>(`superadmin/admins/${id}`, input);
}

export function deleteAdmin(id: string): Promise<void> {
  return apiDelete<void>(`superadmin/admins/${id}`);
}

export function updateSubscription(id: string, input: SubscriptionInput): Promise<Admin> {
  return apiPatch<Admin>(`superadmin/admins/${id}/subscription`, input);
}

export function resetAdminPassword(id: string, input: ResetPasswordInput): Promise<void> {
  return apiPost<void>(`superadmin/admins/${id}/reset-password`, input);
}
