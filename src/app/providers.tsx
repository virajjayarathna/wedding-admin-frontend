'use client';

import { useState } from 'react';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { ApiError } from '@/lib/api-error';
import { useAuthStore } from '@/features/auth/store';

function redirectToLogin() {
  const onSuperAdminSide = window.location.pathname.startsWith('/superadmin');
  // A hard navigation, not router.push: a 401 means every cached query and
  // the auth store are no longer trustworthy, and a full reload is the
  // simplest way to guarantee nothing stale survives into the next session.
  window.location.href = onSuperAdminSide ? '/superadmin/login' : '/login';
}

function handleAuthError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    useAuthStore.getState().setUser(null);
    redirectToLogin();
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
        queryCache: new QueryCache({ onError: handleAuthError }),
        mutationCache: new MutationCache({ onError: handleAuthError }),
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
