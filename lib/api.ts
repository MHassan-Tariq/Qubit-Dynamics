import type { Preferences, Profile, RevenuePoint, User, UserInput } from "./types";
import { ApiError } from "./api-error";
import type { LoginInput, SignupInput } from "./auth-validation";

/**
 * Client for the Next.js route handlers in app/api (backed by Neon Postgres).
 * Components only talk to this module, never to fetch directly.
 */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (res.status === 401 && typeof window !== "undefined" && !url.startsWith("/api/auth/")) {
    // Session expired: send the user to log in, then back here.
    const login = new URL("/login", window.location.origin);
    login.searchParams.set("next", window.location.pathname);
    window.location.assign(login);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string; errors?: Record<string, string> } | null;
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status}).`, body?.errors);
  }
  return (await res.json()) as T;
}

const send = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export interface Settings {
  profile: Profile;
  preferences: Preferences;
}

export interface AccountInfo {
  name: string;
  email: string;
}

export const login = (input: LoginInput) => request<AccountInfo>("/api/auth/login", send("POST", input));
export const signup = (input: SignupInput) => request<AccountInfo>("/api/auth/signup", send("POST", input));
export const logout = () => request<{ ok: true }>("/api/auth/logout", { method: "POST" });
export const me = () => request<AccountInfo>("/api/auth/me");

export const listUsers = () => request<User[]>("/api/users");
export const listRevenue = () => request<RevenuePoint[]>("/api/revenue");
export const createUser = (input: UserInput) => request<User>("/api/users", send("POST", input));
export const updateUser = (id: string, input: UserInput) => request<User>(`/api/users/${encodeURIComponent(id)}`, send("PATCH", input));
export const restoreUser = (user: User) => request<User>(`/api/users/${encodeURIComponent(user.id)}`, send("PUT", user));
export const deleteUser = (id: string) => request<{ id: string }>(`/api/users/${encodeURIComponent(id)}`, { method: "DELETE" });
export const getSettings = () => request<Settings>("/api/settings");
export const saveProfile = (profile: Profile) => request<Settings>("/api/settings", send("PUT", { profile })).then((s) => s.profile);
export const savePreferences = (preferences: Preferences) =>
  request<Settings>("/api/settings", send("PUT", { preferences })).then((s) => s.preferences);
