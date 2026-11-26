import type { Role, User, UserInput, UserStatus } from "./types";

export const ROLES: Role[] = ["Admin", "Manager", "Analyst", "Viewer"];
export const STATUSES: UserStatus[] = ["Active", "Invited", "Suspended"];

export interface UserFilters {
  query: string;
  role: Role | "all";
  status: UserStatus | "all";
}

export const EMPTY_FILTERS: UserFilters = { query: "", role: "all", status: "all" };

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

export type UsersAction =
  | { type: "set"; users: User[] }
  | { type: "add"; user: User }
  | { type: "update"; id: string; changes: Partial<UserInput> }
  | { type: "remove"; id: string }
  | { type: "restore"; user: User; index: number };

export function usersReducer(state: User[], action: UsersAction): User[] {
  switch (action.type) {
    case "set":
      return action.users;
    case "add":
      return [action.user, ...state];
    case "update":
      return state.map((u) => (u.id === action.id ? { ...u, ...action.changes } : u));
    case "remove":
      return state.filter((u) => u.id !== action.id);
    case "restore": {
      const next = [...state];
      next.splice(Math.min(action.index, next.length), 0, action.user);
      return next;
    }
  }
}

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Format checks only (no uniqueness); shared by the UI and the API routes. */
export function validateUserFields(input: UserInput): FieldErrors<"name" | "email"> {
  const errors: FieldErrors<"name" | "email"> = {};
  if (!input.name.trim()) errors.name = "Name is required.";
  if (!EMAIL_PATTERN.test(input.email.trim().toLowerCase())) errors.email = "Enter a valid email address.";
  return errors;
}

export const DUPLICATE_EMAIL = "A user with this email already exists.";

export function validateUserInput(
  input: UserInput,
  existing: User[],
  editingId?: string,
): FieldErrors<"name" | "email"> {
  const errors = validateUserFields(input);
  const email = input.email.trim().toLowerCase();
  if (!errors.email && existing.some((u) => u.id !== editingId && u.email.toLowerCase() === email)) {
    errors.email = DUPLICATE_EMAIL;
  }
  return errors;
}
