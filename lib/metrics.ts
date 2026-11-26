import type { RevenuePoint } from "./types";

/** Customers on the books before the first month of the dataset. */
export const OPENING_CUSTOMERS = 240;

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function sliceRange(series: RevenuePoint[], months: number): RevenuePoint[] {
  return series.slice(-months);
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export interface Summary {
  totalRevenue: number;
  revenueTrend: number;
  activeUsers: number;
  totalUsers: number;
  retention: number;
  monthlyGrowth: number;
}

export interface UserCounts {
  active: number;
  total: number;
}

export function summarize(series: RevenuePoint[], users: UserCounts, months: number): Summary {
  const current = sliceRange(series, months);
  const previous = series.slice(-months * 2, -months);
  const totalRevenue = sum(current.map((p) => p.revenue));
  const previousRevenue = sum(previous.map((p) => p.revenue));
  const last = series.at(-1)?.revenue ?? 0;
  const beforeLast = series.at(-2)?.revenue ?? 0;
  const churned = sum(current.map((p) => p.churned));
  const added = sum(current.map((p) => p.newCustomers));
  const base = OPENING_CUSTOMERS + added;

  return {
    totalRevenue,
    revenueTrend: previous.length === 0 ? 0 : percentChange(totalRevenue, previousRevenue),
    activeUsers: users.active,
    totalUsers: users.total,
    retention: Math.max(0, 100 * (1 - churned / base)),
    monthlyGrowth: percentChange(last, beforeLast),
  };
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export function formatCompact(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatPercent(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function monthLabel(month: string, style: "short" | "long" = "short"): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
    month: style,
    ...(style === "long" ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
