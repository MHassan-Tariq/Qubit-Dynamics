import type { RevenuePoint } from "../types";

const months = [
  "2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05",
  "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11",
];
const revenue = [52400, 54800, 53900, 58700, 61200, 64800, 63100, 69400, 73800, 77200, 81900, 88400];
const added = [18, 21, 17, 24, 26, 29, 22, 31, 34, 33, 38, 42];
const churned = [6, 5, 7, 5, 6, 4, 8, 5, 5, 6, 4, 5];

export const revenueSeries: RevenuePoint[] = months.map((month, i) => ({
  month,
  revenue: revenue[i],
  newCustomers: added[i],
  churned: churned[i],
}));
