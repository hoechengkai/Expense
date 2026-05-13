import { create } from "zustand";
import { persist } from "zustand/middleware";

type User = {
  id: number;
  name: string;
  email: string;
};

type AuthState = {
  isLoggedIn: boolean;
  user: User | null;
  token: string | null;

  // Actions
  login: (user: User, token: string) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      user: null,
      token: null,

      login: (user, token) =>
        set({ isLoggedIn: true, user, token }),

      logout: () =>
        set({ isLoggedIn: false, user: null, token: null }),
    }),
    {
      name: "auth-storage",
    }
  )
);