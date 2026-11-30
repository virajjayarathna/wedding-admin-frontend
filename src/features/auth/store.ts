import { create } from 'zustand';
import type { AuthUser } from './schema';

// Holds only the user's profile for UI rendering (name, role, status). The
// JWT itself never reaches client code — see src/lib/session.ts.
interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
