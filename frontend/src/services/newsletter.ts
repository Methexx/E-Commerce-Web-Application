import { apiFetch } from "./api";

/** Saves the subscriber; the backend then sends the welcome email. 409 = already subscribed. */
export const subscribe = (email: string) =>
  apiFetch<{ message: string }>("/newsletter", { method: "POST", body: { email } });
