/**
 * Authentication calls to the Spring Boot API (`/api/auth/*`).
 * The session is an httpOnly cookie set by the backend, so nothing is stored in the browser here.
 */
import { AuthError, apiFetch } from "./api";

export { AuthError };

export type AuthProvider = "password" | "google";

export type User = {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
};

export const register = (input: { name: string; email: string; password: string }) =>
  apiFetch<{ message: string }>("/auth/register", { method: "POST", body: input });

export const verifyEmail = (email: string, code: string) =>
  apiFetch<User>("/auth/verify-email", { method: "POST", body: { email, code } });

export const resendVerification = (email: string) =>
  apiFetch<{ message: string }>("/auth/resend-verification", { method: "POST", body: { email } });

export const login = (input: { email: string; password: string; remember: boolean }) =>
  apiFetch<User>("/auth/login", { method: "POST", body: input });

/** `credential` is the Google ID token returned by Google Identity Services. */
export const googleLogin = (credential: string) =>
  apiFetch<User>("/auth/google", { method: "POST", body: { credential } });

export const logout = () => apiFetch<{ message: string }>("/auth/logout", { method: "POST" });

export const forgotPassword = (email: string) =>
  apiFetch<{ message: string }>("/auth/forgot-password", { method: "POST", body: { email } });

export const resetPassword = (token: string, password: string) =>
  apiFetch<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: { token, password },
  });

export const changePassword = (currentPassword: string, newPassword: string) =>
  apiFetch<{ message: string }>("/auth/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });

export const updateName = (name: string) =>
  apiFetch<User>("/auth/me", { method: "PATCH", body: { name } });

/** The signed-in user, or null when signed out or the server is unreachable. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    return await apiFetch<User>("/auth/me");
  } catch {
    return null;
  }
}
