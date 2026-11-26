import type { Paginated, Preferences, Profile, RevenuePoint, User, UserInput, UserSummary } from "@/lib/types";
import { defaultPreferences, defaultProfile } from "@/lib/data/defaults";
import { revenueSeries } from "@/lib/data/revenue";
import { seedUsers } from "@/lib/data/users";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { queryUsers, type UserQuery } from "@/lib/users";
import { hashPassword } from "./password";

/**
 * Mock backend. All data lives in this module's memory (no database): it is seeded on first use
 * and resets when the server restarts. The store hangs off globalThis so Next.js hot reload
 * doesn't wipe it during development. Every function is async to match what a real backend exposes.
 */
interface StoredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

interface Store {
  users: User[];
  revenue: RevenuePoint[];
  profile: Profile;
  preferences: Preferences;
  accounts: StoredAccount[];
  seeded?: Promise<void>;
}

const g = globalThis as unknown as { __qdStore?: Store };

function store(): Store {
  g.__qdStore ??= {
    users: seedUsers.map((u) => ({ ...u })),
    revenue: revenueSeries.map((p) => ({ ...p })),
    profile: { ...defaultProfile },
    preferences: { ...defaultPreferences },
    accounts: [],
  };
  return g.__qdStore;
}

/** The demo account is hashed once, lazily, the first time accounts are touched. */
async function ready(): Promise<Store> {
  const s = store();
  s.seeded ??= hashPassword(DEMO_PASSWORD).then((passwordHash) => {
    s.accounts.push({ id: "acc_demo", name: "Hassan Tariq", email: DEMO_EMAIL, passwordHash });
  });
  await s.seeded;
  return s;
}

const norm = (email: string) => email.trim().toLowerCase();

// ---- users -----------------------------------------------------------------------------

export async function listUsersPage(query: UserQuery): Promise<Paginated<User>> {
  return queryUsers(store().users, query);
}

export async function userSummary(): Promise<UserSummary> {
  const { users } = store();
  return {
    total: users.length,
    active: users.filter((u) => u.status === "Active").length,
    recent: [...users].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5),
  };
}

export async function emailTaken(email: string, exceptId?: string): Promise<boolean> {
  return store().users.some((u) => u.id !== exceptId && norm(u.email) === norm(email));
}

export async function createUser(input: UserInput): Promise<User> {
  const today = new Date().toISOString().slice(0, 10);
  const user: User = {
    id: `u_${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: norm(input.email),
    role: input.role,
    status: input.status,
    joinedAt: today,
    lastActive: today,
  };
  store().users.unshift(user);
  return user;
}

export async function updateUser(id: string, input: UserInput): Promise<User | null> {
  const user = store().users.find((u) => u.id === id);
  if (!user) return null;
  Object.assign(user, { name: input.name.trim(), email: norm(input.email), role: input.role, status: input.status });
  return { ...user };
}

/** Re-creates a user with its original id and dates (used by "Undo delete"). */
export async function restoreUser(user: User): Promise<User> {
  const s = store();
  s.users = s.users.filter((u) => u.id !== user.id);
  const restored = { ...user, name: user.name.trim(), email: norm(user.email) };
  s.users.unshift(restored);
  return restored;
}

export async function deleteUser(id: string): Promise<boolean> {
  const s = store();
  const before = s.users.length;
  s.users = s.users.filter((u) => u.id !== id);
  return s.users.length < before;
}

// ---- revenue & settings ----------------------------------------------------------------

export async function listRevenue(): Promise<RevenuePoint[]> {
  return store().revenue.map((p) => ({ ...p }));
}

export interface Settings {
  profile: Profile;
  preferences: Preferences;
}

export async function getSettings(): Promise<Settings> {
  const s = store();
  return { profile: { ...s.profile }, preferences: { ...s.preferences } };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const s = store();
  if (patch.profile) s.profile = { ...patch.profile };
  if (patch.preferences) s.preferences = { ...patch.preferences };
  return getSettings();
}

// ---- accounts (login) ------------------------------------------------------------------

export interface Account {
  id: string;
  name: string;
  email: string;
}

export interface AccountWithHash extends Account {
  passwordHash: string;
}

export async function findAccountByEmail(email: string): Promise<AccountWithHash | null> {
  const s = await ready();
  const found = s.accounts.find((a) => norm(a.email) === norm(email));
  return found ? { ...found } : null;
}

export async function findAccountById(id: string): Promise<Account | null> {
  const s = await ready();
  const found = s.accounts.find((a) => a.id === id);
  return found ? { id: found.id, name: found.name, email: found.email } : null;
}

export async function createAccount(input: { name: string; email: string; passwordHash: string }): Promise<Account> {
  const s = await ready();
  if (s.accounts.some((a) => norm(a.email) === norm(input.email))) {
    throw Object.assign(new Error("duplicate account"), { code: "DUPLICATE" });
  }
  const account: StoredAccount = {
    id: `acc_${crypto.randomUUID().slice(0, 12)}`,
    name: input.name.trim(),
    email: norm(input.email),
    passwordHash: input.passwordHash,
  };
  s.accounts.push(account);
  return { id: account.id, name: account.name, email: account.email };
}
