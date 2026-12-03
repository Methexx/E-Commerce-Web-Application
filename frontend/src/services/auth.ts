/**
 * Demo auth service. Everything lives in this browser's localStorage.
 *
 * The exported functions mirror the planned Spring Boot endpoints
 * (POST /api/auth/login, /register, /social, /forgot-password), so connecting the
 * backend later only means replacing the bodies below with fetch() calls.
 */

export type AuthProvider = "password" | "google" | "facebook" | "apple";

export type User = {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
};

type StoredUser = User & { passwordHash: string | null };

export class AuthError extends Error {
  field?: "email" | "password" | "name";
  constructor(message: string, field?: "email" | "password" | "name") {
    super(message);
    this.field = field;
  }
}

const USERS_KEY = "shopco-users";
const SESSION_KEY = "shopco-session";

const readUsers = (): Record<string, StoredUser> => {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
};

const writeUsers = (users: Record<string, StoredUser>) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Storage unavailable: accounts then live for this visit only.
  }
};

const publicUser = (stored: StoredUser): User => ({
  id: stored.id,
  name: stored.name,
  email: stored.email,
  provider: stored.provider,
});

const hash = async (password: string): Promise<string> => {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(`shopco-demo:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  return `plain:${password}`;
};

const delay = () => new Promise((resolve) => setTimeout(resolve, 600));

const newId = () => `u_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function getSession(): User | null {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    return saved && typeof saved.email === "string" ? (saved as User) : null;
  } catch {
    return null;
  }
}

export function saveSession(user: User | null) {
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore: the user is simply signed out on the next visit.
  }
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  await delay();
  const email = input.email.trim().toLowerCase();
  const users = readUsers();
  if (users[email]) throw new AuthError("An account with this email already exists.", "email");
  const stored: StoredUser = {
    id: newId(),
    name: input.name.trim(),
    email,
    provider: "password",
    passwordHash: await hash(input.password),
  };
  writeUsers({ ...users, [email]: stored });
  return publicUser(stored);
}

export async function login(input: { email: string; password: string }): Promise<User> {
  await delay();
  const email = input.email.trim().toLowerCase();
  const stored = readUsers()[email];
  if (!stored)
    throw new AuthError("No account found with this email. Please register first.", "email");
  if (!stored.passwordHash)
    throw new AuthError(
      `This account uses ${stored.provider} sign-in. Use that button instead.`,
      "email",
    );
  if (stored.passwordHash !== (await hash(input.password)))
    throw new AuthError("Incorrect password. Please try again.", "password");
  return publicUser(stored);
}

export async function socialLogin(input: {
  provider: Exclude<AuthProvider, "password">;
  name: string;
  email: string;
}): Promise<User> {
  await delay();
  const email = input.email.trim().toLowerCase();
  const users = readUsers();
  const existing = users[email];
  if (existing) return publicUser(existing);
  const stored: StoredUser = {
    id: newId(),
    name: input.name.trim(),
    email,
    provider: input.provider,
    passwordHash: null,
  };
  writeUsers({ ...users, [email]: stored });
  return publicUser(stored);
}

export async function forgotPassword(email: string): Promise<void> {
  await delay();
  // A real backend always answers the same way so emails cannot be probed.
  void email;
}

export async function updateName(email: string, name: string): Promise<User> {
  const users = readUsers();
  const stored = users[email.toLowerCase()];
  if (!stored) throw new AuthError("Account not found.");
  const next = { ...stored, name: name.trim() };
  writeUsers({ ...users, [stored.email]: next });
  return publicUser(next);
}
