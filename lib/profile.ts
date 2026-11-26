import { EMAIL_PATTERN, type FieldErrors } from "./users";
import type { Profile } from "./types";

export const BIO_MAX = 280;

export function validateProfile(p: Profile): FieldErrors<"name" | "email" | "bio"> {
  const errors: FieldErrors<"name" | "email" | "bio"> = {};
  if (!p.name.trim()) errors.name = "Name is required.";
  if (!EMAIL_PATTERN.test(p.email.trim())) errors.email = "Enter a valid email address.";
  if (p.bio.length > BIO_MAX) errors.bio = `Bio must be ${BIO_MAX} characters or fewer.`;
  return errors;
}
