import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from './api';
import { useAuthStore } from './store';
import type { LoginRequest } from './schema';

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginRequest) => login(input),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(['auth', 'session'], user);
    },
  });
}
