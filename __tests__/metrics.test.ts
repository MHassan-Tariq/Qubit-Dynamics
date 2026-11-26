import { sliceRange, summarize, formatCurrency, formatCompact, percentChange } from "@/lib/metrics";
import type { RevenuePoint, User } from "@/lib/types";

const series: RevenuePoint[] = Array.from({ length: 12 }, (_, i) => ({
  month: `2026-${String(i + 1).padStart(2, "0")}`,
  revenue: 1000 * (i + 1),
  newCustomers: 10,
  churned: 2,
}));

const users: User[] = [
  { id: "1", name: "A", email: "a@x.co", role: "Admin", status: "Active", joinedAt: "2025-01-01", lastActive: "2026-11-01" },
  { id: "2", name: "B", email: "b@x.co", role: "Viewer", status: "Active", joinedAt: "2025-01-01", lastActive: "2026-11-01" },
  { id: "3", name: "C", email: "c@x.co", role: "Viewer", status: "Suspended", joinedAt: "2025-01-01", lastActive: "2026-11-01" },
  { id: "4", name: "D", email: "d@x.co", role: "Viewer", status: "Invited", joinedAt: "2025-01-01", lastActive: "2026-11-01" },
];

describe("percentChange", () => {
  it("computes growth and guards divide-by-zero", () => {
    expect(percentChange(110, 100)).toBeCloseTo(10);
    expect(percentChange(50, 100)).toBeCloseTo(-50);
    expect(percentChange(5, 0)).toBe(0);
  });
});

describe("sliceRange", () => {
  it("returns the last N months", () => {
    expect(sliceRange(series, 6)).toHaveLength(6);
    expect(sliceRange(series, 6)[0].month).toBe("2026-07");
    expect(sliceRange(series, 12)).toHaveLength(12);
  });
  it("never returns more than available", () => {
    expect(sliceRange(series, 24)).toHaveLength(12);
  });
});

describe("summarize", () => {
  const s = summarize(series, users, 6);
  it("totals revenue for the selected window", () => {
    expect(s.totalRevenue).toBe(7000 + 8000 + 9000 + 10000 + 11000 + 12000);
  });
  it("compares against the preceding window", () => {
    // previous 6 = 1000..6000 = 21000, current = 57000
    expect(s.revenueTrend).toBeCloseTo(((57000 - 21000) / 21000) * 100);
  });
  it("counts only Active users", () => {
    expect(s.activeUsers).toBe(2);
    expect(s.totalUsers).toBe(4);
  });
  it("derives monthly growth from the last two months", () => {
    expect(s.monthlyGrowth).toBeCloseTo(((12000 - 11000) / 11000) * 100);
  });
  it("derives retention from churn vs customers in window", () => {
    // churned 2/month on a rolling base; retention must be within 0..100
    expect(s.retention).toBeGreaterThan(0);
    expect(s.retention).toBeLessThanOrEqual(100);
  });
  it("has zero trend when there is no preceding window", () => {
    expect(summarize(series, users, 12).revenueTrend).toBe(0);
  });
});

describe("formatters", () => {
  it("formats currency without decimals", () => {
    expect(formatCurrency(48230)).toBe("$48,230");
  });
  it("formats compact numbers", () => {
    expect(formatCompact(1250)).toBe("1.3K");
    expect(formatCompact(2_400_000)).toBe("2.4M");
  });
});
