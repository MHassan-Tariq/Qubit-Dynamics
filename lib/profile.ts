import type { Profile } from "./types";
import { profileSchema, validateWith } from "./schemas";
import type { FieldErrors } from "./constants";

export { BIO_MAX } from "./constants";

export function validateProfile(p: Profile): FieldErrors<"name" | "email" | "bio"> {
  return validateWith<"name" | "email" | "bio">(profileSchema, p);
}
