import { create } from 'zustand';
import { tokenManager } from '@/core/http/tokenManager';
import { AuthUserInfo, UserRole } from '../types/auth.types';

export type { UserRole };
export type AuthUser = AuthUserInfo;

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string, mustChangePassword?: boolean) => void;
  setUser: (user: AuthUser) => void;
  setInitialized: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: tokenManager.hasTokens(),
  isLoading: tokenManager.hasTokens(),

  setAuth: (user, accessToken, refreshToken, mustChangePassword) => {
    tokenManager.setTokens(accessToken, refreshToken);
    set({
      user: mustChangePassword !== undefined ? { ...user, mustChangePassword } : user,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),

  setInitialized: () => set({ isLoading: false }),

  logout: () => {
    tokenManager.clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
