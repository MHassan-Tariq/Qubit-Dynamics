import { validateLogin, validateSignup, safeRedirectPath } from "@/lib/auth-validation";

describe("validateLogin", () => {
  it("accepts a well-formed email and any non-empty password", () => {
    expect(validateLogin({ email: "a@b.co", password: "x" })).toEqual({});
  });
  it("flags a bad email and a missing password", () => {
    const e = validateLogin({ email: "nope", password: "" });
    expect(e.email).toBeDefined();
    expect(e.password).toBeDefined();
  });
});

describe("validateSignup", () => {
  const ok = { name: "Jo Park", email: "jo@park.co", password: "Passw0rdX", confirmPassword: "Passw0rdX" };
  it("accepts valid input", () => {
    expect(validateSignup(ok)).toEqual({});
  });
  it("requires a name and a valid email", () => {
    const e = validateSignup({ ...ok, name: " ", email: "x" });
    expect(e.name).toBeDefined();
    expect(e.email).toBeDefined();
  });
  it("requires 8+ characters with a letter and a number", () => {
    expect(validateSignup({ ...ok, password: "short1", confirmPassword: "short1" }).password).toMatch(/8/);
    expect(validateSignup({ ...ok, password: "allletters", confirmPassword: "allletters" }).password).toBeDefined();
    expect(validateSignup({ ...ok, password: "12345678", confirmPassword: "12345678" }).password).toBeDefined();
  });
  it("requires the confirmation to match", () => {
    expect(validateSignup({ ...ok, confirmPassword: "different1" }).confirmPassword).toMatch(/match/i);
  });
});

describe("safeRedirectPath", () => {
  it("allows in-app paths", () => {
    expect(safeRedirectPath("/dashboard/users")).toBe("/dashboard/users");
  });
  it("rejects external and malformed targets (open-redirect guard)", () => {
    expect(safeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.com")).toBe("/dashboard");
    expect(safeRedirectPath("/\\evil.com")).toBe("/dashboard");
    expect(safeRedirectPath(undefined)).toBe("/dashboard");
  });
});
