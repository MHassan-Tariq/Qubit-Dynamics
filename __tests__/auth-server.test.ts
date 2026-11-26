// @vitest-environment node
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { createSessionToken, verifySessionToken } from "@/lib/server/session";

beforeAll(() => {
  process.env.AUTH_SECRET = "test-secret-value-that-is-long-enough";
});

describe("password hashing", () => {
  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("Correct1Horse");
    expect(await verifyPassword("Correct1Horse", hash)).toBe(true);
    expect(await verifyPassword("wrong-password1", hash)).toBe(false);
  });
  it("salts: the same password hashes differently each time", async () => {
    expect(await hashPassword("Same1Password")).not.toBe(await hashPassword("Same1Password"));
  });
  it("never stores the plain password in the hash", async () => {
    expect(await hashPassword("Plain1Text")).not.toContain("Plain1Text");
  });
  it("rejects malformed hashes instead of throwing", async () => {
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});

describe("session tokens", () => {
  const payload = { sub: "acc_1", name: "Jo", email: "jo@x.co" };
  it("round-trips a valid token", () => {
    const token = createSessionToken(payload, 60);
    expect(verifySessionToken(token)).toMatchObject(payload);
  });
  it("rejects a tampered token", () => {
    const [body, sig] = createSessionToken(payload, 60).split(".");
    const forged = Buffer.from(JSON.stringify({ ...payload, sub: "admin", exp: 9999999999 })).toString("base64url");
    expect(verifySessionToken(`${forged}.${sig}`)).toBeNull();
    expect(verifySessionToken(`${body}.AAAA`)).toBeNull();
  });
  it("rejects an expired token", () => {
    expect(verifySessionToken(createSessionToken(payload, -1))).toBeNull();
  });
  it("rejects missing or garbage input", () => {
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("not-a-token")).toBeNull();
  });
  it("rejects a token signed with a different secret", () => {
    const token = createSessionToken(payload, 60);
    process.env.AUTH_SECRET = "a-completely-different-secret-value";
    expect(verifySessionToken(token)).toBeNull();
    process.env.AUTH_SECRET = "test-secret-value-that-is-long-enough";
  });
});
