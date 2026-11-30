import { describe, expect, it } from 'vitest';
import { useAuthStore } from './store';

describe('useAuthStore', () => {
  it('starts with no user', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('setUser updates and clears the current user', () => {
    useAuthStore.getState().setUser({ id: '1', email: 'a@b.com', role: 'ADMIN' });
    expect(useAuthStore.getState().user?.email).toBe('a@b.com');

    useAuthStore.getState().setUser(null);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
