import type { Preferences, Profile, RevenuePoint, User, UserInput } from "@/lib/types";
import { defaultPreferences, defaultProfile } from "@/lib/data/defaults";
import { getPool } from "./db";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: User["role"];
  status: User["status"];
  joined_at: string;
  last_active: string;
}

const USER_COLUMNS = "id, name, email, role, status, joined_at::text, last_active::text";

const toUser = (r: UserRow): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: r.role,
  status: r.status,
  joinedAt: r.joined_at,
  lastActive: r.last_active,
});

export async function listUsers(): Promise<User[]> {
  const { rows } = await getPool().query<UserRow>(`select ${USER_COLUMNS} from app_users order by seq desc`);
  return rows.map(toUser);
}

export async function createUser(input: UserInput): Promise<User> {
  const id = `u_${crypto.randomUUID().slice(0, 8)}`;
  const { rows } = await getPool().query<UserRow>(
    `insert into app_users (id, name, email, role, status, joined_at, last_active)
     values ($1, $2, $3, $4, $5, current_date, current_date)
     returning ${USER_COLUMNS}`,
    [id, input.name.trim(), input.email.trim().toLowerCase(), input.role, input.status],
  );
  return toUser(rows[0]);
}

export async function updateUser(id: string, input: UserInput): Promise<User | null> {
  const { rows } = await getPool().query<UserRow>(
    `update app_users set name = $2, email = $3, role = $4, status = $5
     where id = $1 returning ${USER_COLUMNS}`,
    [id, input.name.trim(), input.email.trim().toLowerCase(), input.role, input.status],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

/** Re-creates a user with its original id and dates (used by "Undo delete"). */
export async function restoreUser(user: User): Promise<User> {
  const { rows } = await getPool().query<UserRow>(
    `insert into app_users (id, name, email, role, status, joined_at, last_active)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (id) do update set name = excluded.name, email = excluded.email,
       role = excluded.role, status = excluded.status
     returning ${USER_COLUMNS}`,
    [user.id, user.name.trim(), user.email.trim().toLowerCase(), user.role, user.status, user.joinedAt, user.lastActive],
  );
  return toUser(rows[0]);
}

export async function deleteUser(id: string): Promise<boolean> {
  const result = await getPool().query("delete from app_users where id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function listRevenue(): Promise<RevenuePoint[]> {
  const { rows } = await getPool().query<{ month: string; revenue: number; new_customers: number; churned: number }>(
    "select month, revenue, new_customers, churned from revenue_points order by month asc",
  );
  return rows.map((r) => ({ month: r.month, revenue: r.revenue, newCustomers: r.new_customers, churned: r.churned }));
}

export interface Settings {
  profile: Profile;
  preferences: Preferences;
}

export async function getSettings(): Promise<Settings> {
  const { rows } = await getPool().query<{ profile: Profile; preferences: Preferences }>(
    "select profile, preferences from workspace_settings where id = 1",
  );
  return rows[0] ?? { profile: defaultProfile, preferences: defaultPreferences };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const next: Settings = { profile: patch.profile ?? current.profile, preferences: patch.preferences ?? current.preferences };
  await getPool().query(
    `insert into workspace_settings (id, profile, preferences) values (1, $1, $2)
     on conflict (id) do update set profile = excluded.profile, preferences = excluded.preferences`,
    [JSON.stringify(next.profile), JSON.stringify(next.preferences)],
  );
  return next;
}

export async function emailTaken(email: string, exceptId?: string): Promise<boolean> {
  const { rows } = await getPool().query(
    "select 1 from app_users where lower(email) = lower($1) and ($2::text is null or id <> $2) limit 1",
    [email.trim(), exceptId ?? null],
  );
  return rows.length > 0;
}

export interface Account {
  id: string;
  name: string;
  email: string;
}

export interface AccountWithHash extends Account {
  passwordHash: string;
}

export async function findAccountByEmail(email: string): Promise<AccountWithHash | null> {
  const { rows } = await getPool().query<{ id: string; name: string; email: string; password_hash: string }>(
    "select id, name, email, password_hash from accounts where lower(email) = lower($1)",
    [email.trim()],
  );
  return rows[0] ? { id: rows[0].id, name: rows[0].name, email: rows[0].email, passwordHash: rows[0].password_hash } : null;
}

export async function createAccount(input: { name: string; email: string; passwordHash: string }): Promise<Account> {
  const id = `acc_${crypto.randomUUID().slice(0, 12)}`;
  const { rows } = await getPool().query<Account>(
    "insert into accounts (id, name, email, password_hash) values ($1, $2, $3, $4) returning id, name, email",
    [id, input.name.trim(), input.email.trim().toLowerCase(), input.passwordHash],
  );
  return rows[0];
}
