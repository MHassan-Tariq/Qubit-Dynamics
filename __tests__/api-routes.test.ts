// @vitest-environment node
import { vi } from "vitest";
import type { User } from "@/lib/types";
import { createSessionToken, SESSION_COOKIE } from "@/lib/server/session";
import { hashPassword } from "@/lib/server/password";

vi.mock("@/lib/server/repo");
import * as repo from "@/lib/server/repo";
import { GET as listUsers, POST as createUser } from "@/app/api/users/route";
import { GET as getSummary } from "@/app/api/users/summary/route";
import { PATCH, PUT, DELETE } from "@/app/api/users/[id]/route";
import { GET as getRevenue } from "@/app/api/revenue/route";
import { GET as getSettings, PUT as putSettings } from "@/app/api/settings/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";

const mocked = vi.mocked(repo);
const user: User = { id: "u1", name: "Amara", email: "amara@acme.io", role: "Admin", status: "Active", joinedAt: "2025-01-10", lastActive: "2026-11-20" };
const valid = { name: "Jo Park", email: "jo@park.co", role: "Manager", status: "Invited" };

beforeAll(() => {
  process.env.AUTH_SECRET = "test-secret-value-that-is-long-enough";
});
beforeEach(() => vi.resetAllMocks());

const token = () => createSessionToken({ sub: "acc_1", name: "Tester", email: "t@x.co" }, 60);
function req(method: string, body?: unknown, authed = true) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (authed) headers.cookie = `${SESSION_COOKIE}=${token()}`;
  return new Request("http://localhost/api", { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}
const authHeader = () => ({ cookie: `${SESSION_COOKIE}=${token()}` });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

describe("session guard (every data route)", () => {
  it("returns 401 without a valid session cookie", async () => {
    expect((await listUsers(req("GET", undefined, false))).status).toBe(401);
    expect((await getSummary(req("GET", undefined, false))).status).toBe(401);
    expect((await createUser(req("POST", valid, false))).status).toBe(401);
    expect((await PATCH(req("PATCH", valid, false), ctx("u1"))).status).toBe(401);
    expect((await PUT(req("PUT", user, false), ctx("u1"))).status).toBe(401);
    expect((await DELETE(req("DELETE", undefined, false), ctx("u1"))).status).toBe(401);
    expect((await getRevenue(req("GET", undefined, false))).status).toBe(401);
    expect((await getSettings(req("GET", undefined, false))).status).toBe(401);
    expect((await putSettings(req("PUT", {}, false))).status).toBe(401);
    expect(mocked.listUsersPage).not.toHaveBeenCalled();
  });
  it("returns 401 for a forged cookie", async () => {
    const r = new Request("http://localhost/api", { headers: { cookie: `${SESSION_COOKIE}=forged.value` } });
    expect((await listUsers(r)).status).toBe(401);
  });
});

describe("/api/users", () => {
  const page = { items: [user], total: 1, page: 1, pageSize: 10, totalPages: 1 };

  it("GET returns a paginated page, passing parsed query params to the data layer", async () => {
    mocked.listUsersPage.mockResolvedValue(page);
    const res = await listUsers(new Request("http://localhost/api/users?page=2&pageSize=5&q=amara&role=Admin&status=Active", { headers: authHeader() }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(page);
    expect(mocked.listUsersPage).toHaveBeenCalledWith({ page: 2, pageSize: 5, query: "amara", role: "Admin", status: "Active" });
  });
  it("GET sanitises hostile pagination params", async () => {
    mocked.listUsersPage.mockResolvedValue(page);
    await listUsers(new Request("http://localhost/api/users?page=-3&pageSize=9999&role=Root", { headers: authHeader() }));
    expect(mocked.listUsersPage).toHaveBeenCalledWith({ page: 1, pageSize: 50, query: "", role: "all", status: "all" });
  });
  it("GET returns a generic 500 and hides the internal error", async () => {
    mocked.listUsersPage.mockRejectedValue(new Error("internal detail: secret-token"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await listUsers(req("GET"));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("secret");
  });
  it("GET /summary returns counts and recent users", async () => {
    mocked.userSummary.mockResolvedValue({ total: 12, active: 9, recent: [user] });
    const res = await getSummary(req("GET"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 12, active: 9, recent: [user] });
  });
  it("POST creates a user (201)", async () => {
    mocked.emailTaken.mockResolvedValue(false);
    mocked.createUser.mockResolvedValue(user);
    const res = await createUser(req("POST", valid));
    expect(res.status).toBe(201);
    expect(mocked.createUser).toHaveBeenCalledWith(valid);
  });
  it("POST rejects malformed payloads (400), invalid fields (422) and duplicates (409)", async () => {
    expect((await createUser(req("POST", { name: "x" }))).status).toBe(400);
    expect((await createUser(req("POST", { ...valid, role: "Root" }))).status).toBe(400);
    const bad = await createUser(req("POST", { ...valid, name: " ", email: "nope" }));
    expect(bad.status).toBe(422);
    expect((await bad.json()).errors).toMatchObject({ name: expect.any(String), email: expect.any(String) });
    mocked.emailTaken.mockResolvedValue(true);
    const dup = await createUser(req("POST", valid));
    expect(dup.status).toBe(409);
    expect(mocked.createUser).not.toHaveBeenCalled();
  });
});

describe("/api/users/[id]", () => {
  it("PATCH updates, 404s for unknown ids, 409s for duplicate emails", async () => {
    mocked.emailTaken.mockResolvedValue(false);
    mocked.updateUser.mockResolvedValueOnce(user);
    expect((await PATCH(req("PATCH", valid), ctx("u1"))).status).toBe(200);
    mocked.updateUser.mockResolvedValueOnce(null);
    expect((await PATCH(req("PATCH", valid), ctx("nope"))).status).toBe(404);
    mocked.emailTaken.mockResolvedValue(true);
    expect((await PATCH(req("PATCH", valid), ctx("u1"))).status).toBe(409);
  });
  it("PUT restores a deleted user and requires matching ids", async () => {
    mocked.emailTaken.mockResolvedValue(false);
    mocked.restoreUser.mockResolvedValue(user);
    expect((await PUT(req("PUT", user), ctx("u1"))).status).toBe(200);
    expect((await PUT(req("PUT", user), ctx("other"))).status).toBe(400);
    expect((await PUT(req("PUT", { ...user, joinedAt: "yesterday" }), ctx("u1"))).status).toBe(400);
  });
  it("DELETE removes, and 404s when already gone", async () => {
    mocked.deleteUser.mockResolvedValueOnce(true);
    expect((await DELETE(req("DELETE"), ctx("u1"))).status).toBe(200);
    mocked.deleteUser.mockResolvedValueOnce(false);
    expect((await DELETE(req("DELETE"), ctx("u1"))).status).toBe(404);
  });
});

describe("/api/revenue and /api/settings", () => {
  it("returns revenue", async () => {
    mocked.listRevenue.mockResolvedValue([{ month: "2026-11", revenue: 1, newCustomers: 1, churned: 0 }]);
    expect((await (await getRevenue(req("GET"))).json())).toHaveLength(1);
  });
  const profile = { name: "Nadia", email: "n@q.io", role: "Owner", bio: "hi", avatarColor: "#0b5a3c" };
  const preferences = { workspaceName: "HQ", weeklyDigest: true, alertEmails: true, productUpdates: false, twoFactor: true };
  it("GET returns settings; PUT validates and saves", async () => {
    mocked.getSettings.mockResolvedValue({ profile, preferences });
    expect((await getSettings(req("GET"))).status).toBe(200);
    mocked.saveSettings.mockResolvedValue({ profile, preferences });
    expect((await putSettings(req("PUT", { profile }))).status).toBe(200);
    expect((await putSettings(req("PUT", { preferences }))).status).toBe(200);
    expect((await putSettings(req("PUT", {}))).status).toBe(400);
    expect((await putSettings(req("PUT", { profile: { ...profile, name: "", email: "x@" } }))).status).toBe(422);
    expect((await putSettings(req("PUT", { preferences: { ...preferences, workspaceName: " " } }))).status).toBe(422);
    expect((await putSettings(req("PUT", { profile: { name: 1 } }))).status).toBe(400);
  });
});

describe("/api/auth", () => {
  const creds = { name: "Jo Park", email: "jo@park.co", password: "Passw0rdX", confirmPassword: "Passw0rdX" };

  it("signup creates an account, sets an HttpOnly session cookie and never returns the hash", async () => {
    mocked.findAccountByEmail.mockResolvedValue(null);
    mocked.createAccount.mockResolvedValue({ id: "acc_9", name: "Jo Park", email: "jo@park.co" });
    const res = await signup(req("POST", creds, false));
    expect(res.status).toBe(201);
    const cookie = res.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(JSON.stringify(await res.json())).not.toMatch(/hash|password/i);
    const stored = mocked.createAccount.mock.calls[0][0];
    expect(stored.passwordHash).not.toContain("Passw0rdX");
  });
  it("signup validates (422) and rejects existing emails (409)", async () => {
    expect((await signup(req("POST", { ...creds, password: "short", confirmPassword: "short" }, false))).status).toBe(422);
    mocked.findAccountByEmail.mockResolvedValue({ id: "a", name: "x", email: "jo@park.co", passwordHash: "h" });
    expect((await signup(req("POST", creds, false))).status).toBe(409);
  });
  it("login succeeds with the right password and sets a cookie", async () => {
    const passwordHash = await hashPassword("Passw0rdX");
    mocked.findAccountByEmail.mockResolvedValue({ id: "acc_9", name: "Jo Park", email: "jo@park.co", passwordHash });
    const res = await login(req("POST", { email: "JO@park.co", password: "Passw0rdX" }, false));
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toContain(`${SESSION_COOKIE}=`);
  });
  it("login gives the same generic 401 for a wrong password and an unknown email", async () => {
    const passwordHash = await hashPassword("Passw0rdX");
    mocked.findAccountByEmail.mockResolvedValueOnce({ id: "a", name: "x", email: "jo@park.co", passwordHash });
    const wrong = await login(req("POST", { email: "jo@park.co", password: "Wrong1234" }, false));
    mocked.findAccountByEmail.mockResolvedValueOnce(null);
    const unknown = await login(req("POST", { email: "ghost@park.co", password: "Wrong1234" }, false));
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect((await login(req("POST", { email: "bad" }, false))).status).toBe(400);
  });
  it("me returns the account for a valid session and 401 otherwise", async () => {
    const ok = await me(req("GET"));
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ name: "Tester", email: "t@x.co" });
    expect((await me(req("GET", undefined, false))).status).toBe(401);
  });
  it("me returns the CURRENT account details, not the (possibly stale) copy inside an old cookie", async () => {
    mocked.findAccountById.mockResolvedValue({ id: "acc_1", name: "Renamed Person", email: "new@x.co" });
    const res = await me(req("GET"));
    expect(await res.json()).toEqual({ name: "Renamed Person", email: "new@x.co" });
    expect(mocked.findAccountById).toHaveBeenCalledWith("acc_1");
  });
  it("logout clears the cookie", async () => {
    const res = await logout();
    expect(res.headers.get("set-cookie")).toMatch(/Max-Age=0|expires=/i);
  });
});
