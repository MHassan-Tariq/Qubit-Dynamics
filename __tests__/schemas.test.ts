import { userSchema, loginSchema, signupSchema, profileSchema, preferencesSchema, toFieldErrors } from "@/lib/schemas";
import { ValidationError } from "yup";

describe("yup schemas", () => {
  it("userSchema enforces enums and trims", async () => {
    await expect(userSchema.validate({ name: " Jo ", email: "jo@x.co", role: "Viewer", status: "Active" })).resolves.toMatchObject({ name: "Jo" });
    await expect(userSchema.validate({ name: "Jo", email: "jo@x.co", role: "Root", status: "Active" })).rejects.toBeInstanceOf(ValidationError);
  });
  it("loginSchema", () => {
    expect(loginSchema.isValidSync({ email: "a@b.co", password: "x" })).toBe(true);
    expect(loginSchema.isValidSync({ email: "a@b.co", password: "" })).toBe(false);
  });
  it("signupSchema compares password and confirmation", () => {
    const base = { name: "Jo", email: "jo@x.co", password: "Passw0rdX", confirmPassword: "Passw0rdX" };
    expect(signupSchema.isValidSync(base)).toBe(true);
    expect(signupSchema.isValidSync({ ...base, confirmPassword: "nope" })).toBe(false);
  });
  it("profileSchema caps the bio at 280 characters", () => {
    const base = { name: "Jo", email: "jo@x.co", role: "Owner", bio: "a".repeat(280) };
    expect(profileSchema.isValidSync(base)).toBe(true);
    expect(profileSchema.isValidSync({ ...base, bio: "a".repeat(281) })).toBe(false);
  });
  it("preferencesSchema requires a workspace name", () => {
    const base = { workspaceName: "HQ", weeklyDigest: true, alertEmails: true, productUpdates: false, twoFactor: true };
    expect(preferencesSchema.isValidSync(base)).toBe(true);
    expect(preferencesSchema.isValidSync({ ...base, workspaceName: " " })).toBe(false);
  });
  it("toFieldErrors keeps the first message per field", () => {
    try {
      signupSchema.validateSync({ name: "", email: "x", password: "a", confirmPassword: "b" }, { abortEarly: false });
    } catch (err) {
      const e = toFieldErrors(err as ValidationError);
      expect(Object.keys(e).sort()).toEqual(["confirmPassword", "email", "name", "password"]);
      expect(typeof e.password).toBe("string");
    }
  });
});
