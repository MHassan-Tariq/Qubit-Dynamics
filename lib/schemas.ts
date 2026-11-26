import * as yup from "yup";
import type { Role, UserStatus } from "./types";
import { BIO_MAX, EMAIL_PATTERN, PASSWORD_MIN, ROLES, STATUSES, type FieldErrors } from "./constants";

/**
 * Single source of truth for validation: the same Yup schemas drive the React Hook Form
 * resolvers in the browser and the request validation in the API route handlers.
 */
const email = yup.string().trim().lowercase().required("Enter a valid email address.").matches(EMAIL_PATTERN, "Enter a valid email address.");

export const userSchema = yup.object({
  name: yup.string().trim().required("Name is required."),
  email,
  role: yup.mixed<Role>().oneOf(ROLES).required(),
  status: yup.mixed<UserStatus>().oneOf(STATUSES).required(),
});

export const loginSchema = yup.object({
  email,
  password: yup.string().required("Enter your password."),
});

export const signupSchema = yup.object({
  name: yup.string().trim().required("Name is required."),
  email,
  password: yup
    .string()
    .required(`Password must be at least ${PASSWORD_MIN} characters.`)
    .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters.`)
    .matches(/[A-Za-z]/, "Use at least one letter and one number.")
    .matches(/\d/, "Use at least one letter and one number."),
  confirmPassword: yup
    .string()
    .required("Passwords do not match.")
    .oneOf([yup.ref("password")], "Passwords do not match."),
});

export const profileSchema = yup.object({
  name: yup.string().trim().required("Name is required."),
  email,
  role: yup.string().default(""),
  bio: yup.string().default("").max(BIO_MAX, `Bio must be ${BIO_MAX} characters or fewer.`),
  avatarColor: yup.string().optional(),
});

export const preferencesSchema = yup.object({
  workspaceName: yup.string().trim().required("Workspace name is required."),
  weeklyDigest: yup.boolean().required(),
  alertEmails: yup.boolean().required(),
  productUpdates: yup.boolean().required(),
  twoFactor: yup.boolean().required(),
});

/** Collapses a Yup error into { field: firstMessage }. */
export function toFieldErrors<K extends string>(error: yup.ValidationError): FieldErrors<K> {
  const out: Record<string, string> = {};
  for (const inner of error.inner.length > 0 ? error.inner : [error]) {
    if (inner.path && !(inner.path in out)) out[inner.path] = inner.message;
  }
  return out as FieldErrors<K>;
}

/** Synchronous validation returning field errors ({} when valid). Used by the API routes. */
export function validateWith<K extends string>(schema: yup.AnySchema, values: unknown): FieldErrors<K> {
  try {
    schema.validateSync(values, { abortEarly: false });
    return {};
  } catch (err) {
    if (err instanceof yup.ValidationError) return toFieldErrors<K>(err);
    throw err;
  }
}
