import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from './api';
import { useAuthStore } from './store';
import type { LoginRequest } from './schema';

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    // Tagged so the global 401 handler (src/app/providers.tsx) can tell a
    // failed login attempt — wrong credentials, not an expired session —
    // apart from every other request, and not redirect the login page to
    // itself before the error has a chance to render.
    mutationKey: ['auth', 'login'],
    mutationFn: (input: LoginRequest) => login(input),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(['auth', 'session'], user);
    },
  });
}
