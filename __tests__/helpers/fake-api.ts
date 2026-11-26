import { vi } from "vitest";
import type { Preferences, Profile, User, UserInput } from "@/lib/types";
import { ApiError } from "@/lib/api-error";
import { defaultPreferences, defaultProfile } from "@/lib/data/defaults";
import { revenueSeries } from "@/lib/data/revenue";
import { queryUsers, type UserQuery } from "@/lib/users";

/**
 * Stateful in-memory stand-in for lib/api.ts. It reuses the real `queryUsers`, so
 * search / filter / pagination behave exactly like the backend. Call `reset()` in beforeEach.
 */
function create() {
  let users: User[] = [];
  let profile: Profile = defaultProfile;
  let preferences: Preferences = defaultPreferences;
  let counter = 0;

  const taken = (email: string, exceptId?: string) => users.some((u) => u.id !== exceptId && u.email.toLowerCase() === email.trim().toLowerCase());
  const dup = () => new ApiError(409, "A user with this email already exists.", { email: "A user with this email already exists." });

  return {
    reset(seed: User[] = []) {
      users = seed.map((u) => ({ ...u }));
      profile = defaultProfile;
      preferences = defaultPreferences;
      counter = 0;
      for (const fn of Object.values(this)) if (vi.isMockFunction(fn)) fn.mockClear();
    },
    listUsers: vi.fn(async (query: UserQuery) => queryUsers(users, query)),
    getUserSummary: vi.fn(async () => ({
      total: users.length,
      active: users.filter((u) => u.status === "Active").length,
      recent: [...users].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5),
    })),
    listRevenue: vi.fn(async () => revenueSeries),
    createUser: vi.fn(async (input: UserInput): Promise<User> => {
      if (taken(input.email)) throw dup();
      counter += 1;
      const user: User = { id: `new${counter}`, ...input, joinedAt: "2026-11-26", lastActive: "2026-11-26" };
      users = [user, ...users];
      return user;
    }),
    updateUser: vi.fn(async (id: string, input: UserInput): Promise<User> => {
      if (taken(input.email, id)) throw dup();
      users = users.map((u) => (u.id === id ? { ...u, ...input } : u));
      return users.find((u) => u.id === id)!;
    }),
    restoreUser: vi.fn(async (user: User): Promise<User> => {
      users = [user, ...users.filter((u) => u.id !== user.id)];
      return user;
    }),
    deleteUser: vi.fn(async (id: string) => {
      users = users.filter((u) => u.id !== id);
      return { id };
    }),
    getSettings: vi.fn(async () => ({ profile, preferences })),
    saveProfile: vi.fn(async (p: Profile): Promise<Profile> => (profile = p)),
    savePreferences: vi.fn(async (p: Preferences): Promise<Preferences> => (preferences = p)),
    me: vi.fn(async () => ({ name: "Test User", email: "test@example.com" })),
    logout: vi.fn(async () => ({ ok: true as const })),
    login: vi.fn(),
    signup: vi.fn(),
  };
}

export const fakeApi = create();
