import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Role } from "@prisma/client";

/**
 * Represents the authenticated user profile state retrieved from database syncs.
 */
export interface UserState {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  avatarUrl?: string | null;
}

/**
 * Zustand authentication store state schema definition.
 */
interface AuthStore {
  /** The current active user session profile, or null if unauthenticated. */
  user: UserState | null;
  /** True when checking Supabase token authenticity. */
  isLoading: boolean;
  /** Sets the active user session and updates isLoading to false. */
  setUser: (user: UserState | null) => void;
  /** Explicitly updates the loading indicator state. */
  setLoading: (loading: boolean) => void;
  /** Clears the user profile session (used during logout). */
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      setUser: (user) => set({ user, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      clearAuth: () => set({ user: null, isLoading: false }),
    }),
    {
      name: "restromind-auth-storage",
    }
  )
);
