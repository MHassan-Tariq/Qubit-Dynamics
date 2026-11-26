import { loginSchema, signupSchema, validateWith } from "./schemas";
import type { FieldErrors } from "./constants";

export { PASSWORD_MIN } from "./constants";
export { DEMO_EMAIL, DEMO_PASSWORD } from "./demo";

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput extends LoginInput {
  name: string;
  confirmPassword: string;
}

export const validateLogin = (input: LoginInput): FieldErrors<"email" | "password"> => validateWith(loginSchema, input);

export const validateSignup = (input: SignupInput): FieldErrors<"name" | "email" | "password" | "confirmPassword"> =>
  validateWith(signupSchema, input);

/** Only allow in-app absolute paths as post-login targets (blocks open redirects). */
export function safeRedirectPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/dashboard";
  return next;
}
