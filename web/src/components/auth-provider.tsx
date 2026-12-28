"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "@/services/auth";
import type { AuthResponse, UserProfileResponse } from "@/types/auth";

interface AuthContextType {
  user: UserProfileResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  getProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!(
    typeof window !== "undefined" &&
    (localStorage.getItem("lumina_access_token") ||
      document.cookie.includes("lumina_access_token="))
  );

  const loadUser = useCallback(async () => {
    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadUser();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        await authService.login({ email, password });
        await loadUser();
      } finally {
        setIsLoading(false);
      }
    },
    [loadUser]
  );

  const register = useCallback(
    async (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone?: string;
    }) => {
      setIsLoading(true);
      try {
        await authService.register(data);
        await loadUser();
      } finally {
        setIsLoading(false);
      }
    },
    [loadUser]
  );

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setIsLoading(false);
    window.location.href = "/login";
  }, []);

  const refresh = useCallback(async () => {
    const refreshToken =
      typeof window !== "undefined"
        ? localStorage.getItem("lumina_refresh_token") ||
          authService["getCookie"]("lumina_refresh_token")
        : null;
    if (refreshToken) {
      await authService.refresh(refreshToken);
      await loadUser();
    }
  }, [loadUser]);

  const getProfile = useCallback(async () => {
    await loadUser();
  }, [loadUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refresh,
        getProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
