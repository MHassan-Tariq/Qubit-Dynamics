import { filterUsers, queryUsers, parseUserQuery, validateUserFields, EMPTY_FILTERS, hasActiveFilters } from "@/lib/users";
import type { User } from "@/lib/types";

const mk = (i: number, over: Partial<User> = {}): User => ({
  id: `u${i}`,
  name: `User ${String(i).padStart(2, "0")}`,
  email: `user${i}@acme.io`,
  role: i % 2 === 0 ? "Analyst" : "Viewer",
  status: i % 3 === 0 ? "Suspended" : "Active",
  joinedAt: "2026-01-01",
  lastActive: "2026-11-01",
  ...over,
});
const many = Array.from({ length: 25 }, (_, i) => mk(i + 1));

const base: User[] = [
  mk(1, { name: "Amara Okafor", email: "amara@acme.io", role: "Admin", status: "Active" }),
  mk(2, { name: "Lukas Brandt", email: "lukas@nimbus.de", role: "Analyst", status: "Invited" }),
  mk(3, { name: "Priya Raman", email: "priya@acme.io", role: "Analyst", status: "Suspended" }),
];

describe("filterUsers", () => {
  it("returns everyone with empty filters", () => {
    expect(filterUsers(base, EMPTY_FILTERS)).toHaveLength(3);
  });
  it("searches name and email, case-insensitively, trimming whitespace", () => {
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "PRIYA" }).map((u) => u.id)).toEqual(["u3"]);
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "acme.io" })).toHaveLength(2);
    expect(filterUsers(base, { ...EMPTY_FILTERS, query: "  lukas " })).toHaveLength(1);
  });
  it("combines role, status and search", () => {
    expect(filterUsers(base, { ...EMPTY_FILTERS, role: "Analyst" })).toHaveLength(2);
    expect(filterUsers(base, { ...EMPTY_FILTERS, status: "Invited" }).map((u) => u.id)).toEqual(["u2"]);
    expect(filterUsers(base, { query: "acme", role: "Analyst", status: "all" }).map((u) => u.id)).toEqual(["u3"]);
  });
  it("reports whether any filter is active", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: " x " })).toBe(true);
  });
});

describe("queryUsers (server-side pagination)", () => {
  const q = { ...EMPTY_FILTERS, page: 1, pageSize: 10 };
  it("returns the requested page with totals", () => {
    const p1 = queryUsers(many, q);
    expect(p1.items.map((u) => u.id)).toEqual(many.slice(0, 10).map((u) => u.id));
    expect(p1).toMatchObject({ total: 25, page: 1, pageSize: 10, totalPages: 3 });
    expect(queryUsers(many, { ...q, page: 3 }).items).toHaveLength(5);
  });
  it("clamps an out-of-range page to the last page (e.g. after deleting the last row)", () => {
    expect(queryUsers(many, { ...q, page: 99 })).toMatchObject({ page: 3, totalPages: 3 });
    expect(queryUsers(many, { ...q, page: 0 }).page).toBe(1);
  });
  it("paginates the FILTERED result, not the full list", () => {
    const res = queryUsers(many, { ...q, role: "Analyst" });
    expect(res.total).toBe(12);
    expect(res.totalPages).toBe(2);
    expect(res.items.every((u) => u.role === "Analyst")).toBe(true);
  });
  it("handles an empty result with one (empty) page", () => {
    expect(queryUsers(many, { ...q, query: "zzzz" })).toMatchObject({ items: [], total: 0, page: 1, totalPages: 1 });
  });
});

describe("parseUserQuery", () => {
  const parse = (qs: string) => parseUserQuery(new URLSearchParams(qs));
  it("parses valid params", () => {
    expect(parse("page=2&pageSize=5&q=amara&role=Admin&status=Active")).toEqual({
      page: 2,
      pageSize: 5,
      query: "amara",
      role: "Admin",
      status: "Active",
    });
  });
  it("falls back to safe defaults and clamps hostile input", () => {
    expect(parse("")).toEqual({ page: 1, pageSize: 10, query: "", role: "all", status: "all" });
    expect(parse("page=-3&pageSize=9999&role=Root&status=x")).toEqual({ page: 1, pageSize: 50, query: "", role: "all", status: "all" });
    expect(parse("page=abc&pageSize=0").page).toBe(1);
    expect(parse(`q=${"a".repeat(500)}`).query).toHaveLength(100);
  });
});

describe("validateUserFields (Yup)", () => {
  const ok = { name: "Jo Park", email: "jo@x.co", role: "Viewer", status: "Active" } as const;
  it("accepts valid input", () => {
    expect(validateUserFields(ok)).toEqual({});
  });
  it("requires a name and a valid email", () => {
    const e = validateUserFields({ ...ok, name: " ", email: "nope" });
    expect(e.name).toBe("Name is required.");
    expect(e.email).toBe("Enter a valid email address.");
  });
});
