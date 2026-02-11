import { create } from "zustand";
import type { Session, SessionUser } from "@/types/models";
import * as authApi from "@/api/auth";
import { clearStoredToken, getStoredToken } from "@/api/client";

interface AuthState {
  user: SessionUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const session = await authApi.login(email, password);
      set({ user: session.user, isAuthenticated: true, isLoading: false });
    } catch (err: any) {
      const message =
        err.response?.status === 401
          ? "Invalid email or password"
          : err.message || "Login failed";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, isAuthenticated: false, error: null });
    }
  },

  restoreSession: async () => {
    set({ isLoading: true });
    try {
      const token = await getStoredToken();
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const session = await authApi.getSession();
      if (session?.user) {
        set({ user: session.user, isAuthenticated: true, isLoading: false });
      } else {
        await clearStoredToken();
        set({ isLoading: false });
      }
    } catch {
      await clearStoredToken();
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
