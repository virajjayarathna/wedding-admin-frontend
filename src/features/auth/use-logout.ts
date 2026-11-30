import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logout } from './api';
import { useAuthStore } from './store';

export function useLogout() {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setUser(null);
      // A stale cache from this session must not leak into whoever logs in
      // next on the same browser.
      queryClient.clear();
    },
  });
}
