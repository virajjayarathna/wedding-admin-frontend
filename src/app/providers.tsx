'use client';

import { useState } from 'react';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider, type Mutation } from '@tanstack/react-query';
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

function isLoginMutation(mutation?: Mutation<unknown, unknown, unknown>) {
  const key = mutation?.options.mutationKey;
  return Array.isArray(key) && key[0] === 'auth' && key[1] === 'login';
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
        queryCache: new QueryCache({
          onError: (error) => {
            if (error instanceof ApiError && error.status === 401) {
              useAuthStore.getState().setUser(null);
              redirectToLogin();
            }
          },
        }),
        mutationCache: new MutationCache({
          onError: (error, _variables, _context, mutation) => {
            // A failed login attempt (wrong credentials) is expected to 401
            // — it isn't a session that just expired, and the login form
            // needs to render that error itself rather than being redirected
            // away from before it can.
            if (isLoginMutation(mutation)) return;
            if (error instanceof ApiError && error.status === 401) {
              useAuthStore.getState().setUser(null);
              redirectToLogin();
            }
          },
        }),
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
