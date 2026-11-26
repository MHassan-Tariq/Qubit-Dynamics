import type { Role, UserStatus } from "./types";

export const ROLES: Role[] = ["Admin", "Manager", "Analyst", "Viewer"];
export const STATUSES: UserStatus[] = ["Active", "Invited", "Suspended"];
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const BIO_MAX = 280;
export const PASSWORD_MIN = 8;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;
