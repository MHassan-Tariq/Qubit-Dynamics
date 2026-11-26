import type { Preferences, Profile, User, UserInput } from "@/lib/types";
import { defaultPreferences, defaultProfile } from "@/lib/data/defaults";

/** In-memory stand-in for lib/api.ts, used by UI tests (the real one talks to Neon via /api). */
export function createFakeApi() {
  let counter = 0;
  return {
    listUsers: async (): Promise<User[]> => [],
    listRevenue: async () => [],
    me: async () => ({ name: "Test User", email: "test@example.com" }),
    logout: async () => ({ ok: true as const }),
    getSettings: async () => ({ profile: defaultProfile, preferences: defaultPreferences }),
    createUser: async (input: UserInput): Promise<User> => {
      counter += 1;
      return { id: `new${counter}`, ...input, joinedAt: "2026-11-26", lastActive: "2026-11-26" };
    },
    updateUser: async (id: string, input: UserInput): Promise<User> => ({
      id,
      ...input,
      joinedAt: "2025-01-01",
      lastActive: "2026-11-01",
    }),
    restoreUser: async (user: User): Promise<User> => user,
    deleteUser: async (id: string) => ({ id }),
    saveProfile: async (p: Profile): Promise<Profile> => p,
    savePreferences: async (p: Preferences): Promise<Preferences> => p,
  };
}
