import { EMAIL_PATTERN, type FieldErrors } from "./users";

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput extends LoginInput {
  name: string;
  confirmPassword: string;
}

export const PASSWORD_MIN = 8;
export { DEMO_EMAIL, DEMO_PASSWORD } from "./demo";

export function validateLogin(input: LoginInput): FieldErrors<"email" | "password"> {
  const errors: FieldErrors<"email" | "password"> = {};
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Enter a valid email address.";
  if (!input.password) errors.password = "Enter your password.";
  return errors;
}

export function validateSignup(input: SignupInput): FieldErrors<"name" | "email" | "password" | "confirmPassword"> {
  const errors: FieldErrors<"name" | "email" | "password" | "confirmPassword"> = {};
  if (!input.name.trim()) errors.name = "Name is required.";
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Enter a valid email address.";
  if (input.password.length < PASSWORD_MIN) errors.password = `Password must be at least ${PASSWORD_MIN} characters.`;
  else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) errors.password = "Use at least one letter and one number.";
  if (input.confirmPassword !== input.password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

/** Only allow in-app absolute paths as post-login targets (blocks open redirects). */
export function safeRedirectPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/dashboard";
  return next;
}
