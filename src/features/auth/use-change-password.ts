import { useMutation, useQueryClient } from '@tanstack/react-query';
import { changePassword } from './api';
import { useAuthStore } from './store';

export function useChangePassword() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    // Tagged for the same reason as the login mutation (see
    // src/app/providers.tsx) — a wrong *current* password is expected to
    // 401, and the dialog needs to render that error, not get redirected
    // away from by the global "401 = expired session" handler.
    mutationKey: ['auth', 'change-password'],
    mutationFn: changePassword,
    onSuccess: () => {
      const current = useAuthStore.getState().user;
      if (current) setUser({ ...current, mustChangePassword: false });
      queryClient.invalidateQueries({ queryKey: ['auth', 'session'] });
    },
  });
}
