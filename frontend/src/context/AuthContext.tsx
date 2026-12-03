"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "@/services/auth";
import type { User } from "@/services/auth";

export type AuthView = "login" | "register" | "forgot" | "profile";

type AuthContextValue = {
  user: User | null;
  /** False until the first /auth/me answer arrives, so the UI does not flash "signed out". */
  ready: boolean;
  open: boolean;
  view: AuthView;
  setView: (view: AuthView) => void;
  openAuth: (view?: AuthView) => void;
  closeAuth: () => void;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<AuthView>("login");

  useEffect(() => {
    let cancelled = false;
    authService.getCurrentUser().then((current) => {
      if (cancelled) return;
      setUser(current);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const openAuth = useCallback((nextView: AuthView = "login") => {
    setView(nextView);
    setOpen(true);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      open,
      view,
      setView,
      openAuth,
      closeAuth: () => setOpen(false),
      login: async (email, password, remember) =>
        setUser(await authService.login({ email, password, remember })),
      register: async (name, email, password) => {
        await authService.register({ name, email, password });
      },
      verifyEmail: async (email, code) => setUser(await authService.verifyEmail(email, code)),
      resendVerification: async (email) => {
        await authService.resendVerification(email);
      },
      googleLogin: async (credential) => setUser(await authService.googleLogin(credential)),
      forgotPassword: async (email) => {
        await authService.forgotPassword(email);
      },
      resetPassword: async (token, password) => {
        await authService.resetPassword(token, password);
      },
      changePassword: async (currentPassword, newPassword) => {
        await authService.changePassword(currentPassword, newPassword);
        // A Google-only account now has a password too.
        setUser((current) => (current ? { ...current, provider: "password" } : current));
      },
      updateName: async (name) => setUser(await authService.updateName(name)),
      logout: async () => {
        try {
          await authService.logout();
        } finally {
          setUser(null);
        }
      },
    }),
    [user, ready, open, view, openAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
