export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export type ErrorField =
  "email" | "password" | "name" | "token" | "currentPassword" | "newPassword";

const FIELDS: ErrorField[] = [
  "email",
  "password",
  "name",
  "token",
  "currentPassword",
  "newPassword",
];

/** A failed API call. `field` is set when the backend says which input is wrong. */
export class AuthError extends Error {
  status: number;
  field?: ErrorField;

  constructor(message: string, status = 0, field?: ErrorField) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

type ApiErrorBody = {
  status?: number;
  message?: string;
  errors?: Record<string, string>;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

/** Calls the Spring Boot API with the httpOnly auth cookie and turns its error body into an AuthError. */
export async function apiFetch<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers:
        body === undefined
          ? { Accept: "application/json" }
          : { "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AuthError("Cannot reach the server. Please check your connection and try again.");
  }

  const data = (await response.json().catch(() => null)) as (T & ApiErrorBody) | null;

  if (!response.ok) {
    const errors = data?.errors ?? {};
    const field = FIELDS.find((name) => errors[name]);
    throw new AuthError(
      (field && errors[field]) || data?.message || "Something went wrong. Please try again.",
      response.status,
      field,
    );
  }
  return data as T;
}
