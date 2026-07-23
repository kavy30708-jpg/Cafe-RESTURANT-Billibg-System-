import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UserState {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string | null;
}

interface AuthStore {
  user: UserState | null;
  isLoading: boolean;
  setUser: (user: UserState | null) => void;
  setLoading: (loading: boolean) => void;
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
