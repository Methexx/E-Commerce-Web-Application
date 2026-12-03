"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "@/services/auth";
import type { AuthProvider as ProviderName, User } from "@/services/auth";

export type AuthView = "login" | "register" | "forgot" | "profile";

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  open: boolean;
  view: AuthView;
  setView: (view: AuthView) => void;
  openAuth: (view?: AuthView) => void;
  closeAuth: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  socialLogin: (
    provider: Exclude<ProviderName, "password">,
    name: string,
    email: string,
  ) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<AuthView>("login");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setUser(authService.getSession());
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const signIn = useCallback((next: User) => {
    setUser(next);
    authService.saveSession(next);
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
      login: async (email, password) => signIn(await authService.login({ email, password })),
      register: async (name, email, password) =>
        signIn(await authService.register({ name, email, password })),
      socialLogin: async (provider, name, email) =>
        signIn(await authService.socialLogin({ provider, name, email })),
      forgotPassword: authService.forgotPassword,
      updateName: async (name) => {
        if (user) signIn(await authService.updateName(user.email, name));
      },
      logout: () => {
        setUser(null);
        authService.saveSession(null);
      },
    }),
    [user, ready, open, view, openAuth, signIn],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
