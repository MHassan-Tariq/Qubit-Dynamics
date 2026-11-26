import { filterUsers, usersReducer, validateUserInput, EMPTY_FILTERS } from "@/lib/users";
import type { User } from "@/lib/types";

const base: User[] = [
  { id: "1", name: "Amara Okafor", email: "amara@acme.io", role: "Admin", status: "Active", joinedAt: "2025-01-10", lastActive: "2026-11-20" },
  { id: "2", name: "Lukas Brandt", email: "lukas@nimbus.de", role: "Analyst", status: "Invited", joinedAt: "2026-03-02", lastActive: "2026-11-01" },
  { id: "3", name: "Priya Raman", email: "priya@acme.io", role: "Analyst", status: "Suspended", joinedAt: "2025-06-18", lastActive: "2026-08-14" },
];

describe("filterUsers", () => {
  it("returns everyone with empty filters", () => {
    expect(filterUsers(base, EMPTY_FILTERS)).toHaveLength(3);
  });
  it("searches name and email, case-insensitively", () => {
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "PRIYA" }).map((u) => u.id)).toEqual(["3"]);
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "acme.io" }).map((u) => u.id)).toEqual(["1", "3"]);
  });
  it("filters by role and status and combines with search", () => {
    expect(filterUsers(base, { ...EMPTY_FILTERS, role: "Analyst" })).toHaveLength(2);
    expect(filterUsers(base, { ...EMPTY_FILTERS, status: "Invited" }).map((u) => u.id)).toEqual(["2"]);
    expect(filterUsers(base, { query: "acme", role: "Analyst", status: "all" }).map((u) => u.id)).toEqual(["3"]);
  });
  it("trims whitespace in the query", () => {
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "  lukas " })).toHaveLength(1);
  });
});

describe("usersReducer", () => {
  it("adds a user at the top", () => {
    const next = usersReducer(base, { type: "add", user: { ...base[0], id: "9", name: "New" } });
    expect(next[0].id).toBe("9");
    expect(next).toHaveLength(4);
  });
  it("updates only the targeted user", () => {
    const next = usersReducer(base, { type: "update", id: "2", changes: { role: "Manager", status: "Active" } });
    expect(next.find((u) => u.id === "2")).toMatchObject({ role: "Manager", status: "Active" });
    expect(next.find((u) => u.id === "1")).toEqual(base[0]);
  });
  it("removes a user", () => {
    expect(usersReducer(base, { type: "remove", id: "1" }).map((u) => u.id)).toEqual(["2", "3"]);
  });
  it("restores a removed user at its original index (undo)", () => {
    const removed = usersReducer(base, { type: "remove", id: "2" });
    const restored = usersReducer(removed, { type: "restore", user: base[1], index: 1 });
    expect(restored).toEqual(base);
  });
  it("does not mutate its input", () => {
    const copy = structuredClone(base);
    usersReducer(base, { type: "remove", id: "1" });
    expect(base).toEqual(copy);
  });
});

describe("validateUserInput", () => {
  const ok = { name: "Jo Park", email: "jo@x.co", role: "Viewer", status: "Active" } as const;
  it("accepts valid input", () => {
    expect(validateUserInput(ok, base)).toEqual({});
  });
  it("requires name and a valid email", () => {
    const errors = validateUserInput({ ...ok, name: " ", email: "nope" }, base);
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
  });
  it("rejects duplicate emails but allows the user's own email when editing", () => {
    expect(validateUserInput({ ...ok, email: "AMARA@acme.io" }, base).email).toMatch(/already/i);
    expect(validateUserInput({ ...ok, email: "amara@acme.io" }, base, "1")).toEqual({});
  });
});
