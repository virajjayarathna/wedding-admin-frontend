import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSession } from './api';
import { useAuthStore } from './store';

/**
 * Hydrates the auth store from the httpOnly session cookie on mount (via
 * /api/auth/me). Every portal layout calls this once; the store is what
 * components actually read from.
 */
export function useSession() {
  const setUser = useAuthStore((state) => state.setUser);
  const query = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: fetchSession,
    staleTime: 60_000,
    retry: false,
  });

  useEffect(() => {
    if (query.data !== undefined) setUser(query.data);
  }, [query.data, setUser]);

  return query;
}
