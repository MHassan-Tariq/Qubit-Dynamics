import type { Role, User, UserInput, UserStatus, Paginated } from "./types";
import { userSchema, validateWith } from "./schemas";

export { ROLES, STATUSES, EMAIL_PATTERN } from "./constants";
export type { FieldErrors } from "./constants";
import { ROLES, STATUSES, type FieldErrors } from "./constants";

export interface UserFilters {
  query: string;
  role: Role | "all";
  status: UserStatus | "all";
}

export interface UserQuery extends UserFilters {
  page: number;
  pageSize: number;
}

export const EMPTY_FILTERS: UserFilters = { query: "", role: "all", status: "all" };
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export function hasActiveFilters(f: UserFilters): boolean {
  return f.query.trim() !== "" || f.role !== "all" || f.status !== "all";
}

export function filterUsers(users: User[], f: UserFilters): User[] {
  const q = f.query.trim().toLowerCase();
  return users.filter((u) => {
    if (f.role !== "all" && u.role !== f.role) return false;
    if (f.status !== "all" && u.status !== f.status) return false;
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });
}

/** Filter, then return one page. An out-of-range page is clamped (e.g. after deleting the last row of the last page). */
export function queryUsers(users: User[], q: UserQuery): Paginated<User> {
  const filtered = filterUsers(users, q);
  const pageSize = Math.min(Math.max(1, Math.floor(q.pageSize)), MAX_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, Math.floor(q.page)), totalPages);
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pageSize, totalPages };
}

const toInt = (v: string | null, fallback: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? n : fallback;
};

/** Parses and sanitises ?page=&pageSize=&q=&role=&status= (never trusts the client). */
export function parseUserQuery(params: URLSearchParams): UserQuery {
  const role = params.get("role");
  const status = params.get("status");
  return {
    page: Math.max(1, toInt(params.get("page"), 1)),
    pageSize: toInt(params.get("pageSize"), DEFAULT_PAGE_SIZE) >= 1 ? Math.min(toInt(params.get("pageSize"), DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE,
    query: (params.get("q") ?? "").trim().slice(0, 100),
    role: (ROLES as string[]).includes(role ?? "") ? (role as Role) : "all",
    status: (STATUSES as string[]).includes(status ?? "") ? (status as UserStatus) : "all",
  };
}

/** Format checks (Yup); uniqueness of the email is checked by the API. */
export function validateUserFields(input: UserInput): FieldErrors<"name" | "email"> {
  return validateWith<"name" | "email">(userSchema, input);
}

export const DUPLICATE_EMAIL = "A user with this email already exists.";
