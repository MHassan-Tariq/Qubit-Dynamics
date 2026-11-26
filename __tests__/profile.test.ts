import { validateProfile } from "@/lib/profile";

const ok = { name: "Hassan Tariq", email: "mhassantariqit@gmail.com", role: "Workspace Owner", bio: "Runs ops." };

describe("validateProfile", () => {
  it("accepts a valid profile", () => {
    expect(validateProfile(ok)).toEqual({});
  });
  it("flags missing name, bad email and over-long bio", () => {
    const e = validateProfile({ ...ok, name: "", email: "x@", bio: "a".repeat(281) });
    expect(e.name).toBeDefined();
    expect(e.email).toBeDefined();
    expect(e.bio).toBeDefined();
  });
});
