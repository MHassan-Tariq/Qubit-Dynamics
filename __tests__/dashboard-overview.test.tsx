import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { Overview } from "@/components/dashboard/Overview";
import { revenueSeries } from "@/lib/data/revenue";
import { seedUsers } from "@/lib/data/users";
import { summarize, formatCurrency, sliceRange } from "@/lib/metrics";
import { fakeApi } from "./helpers/fake-api";
import { renderWithProviders } from "./helpers/render";

vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).fakeApi);

const active = seedUsers.filter((u) => u.status === "Active").length;

async function setup() {
  fakeApi.reset(seedUsers);
  renderWithProviders(<Overview />);
  await screen.findByRole("group", { name: "Total revenue" });
}

describe("Overview", () => {
  it("shows four KPI cards computed from the API data", async () => {
    await setup();
    const s = summarize(revenueSeries, { active, total: seedUsers.length }, 12);
    expect(within(screen.getByRole("group", { name: "Total revenue" })).getByText(formatCurrency(s.totalRevenue))).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "Active users" })).getByText(String(active))).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Retention" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Monthly growth" })).toBeInTheDocument();
  });

  it("changes the window with the 6M / 12M timeframe filter", async () => {
    const user = userEvent.setup();
    await setup();
    expect(screen.getByRole("button", { name: "12M" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "6M" }));
    const total = sliceRange(revenueSeries, 6).reduce((a, p) => a + p.revenue, 0);
    expect(within(screen.getByRole("group", { name: "Total revenue" })).getByText(formatCurrency(total))).toBeInTheDocument();
    expect(screen.getAllByTestId("chart-point")).toHaveLength(6);
  });

  it("reveals a tooltip with the month's revenue on hover", async () => {
    const user = userEvent.setup();
    await setup();
    const points = screen.getAllByTestId("chart-point");
    await user.hover(points[points.length - 1]);
    expect(screen.getByRole("tooltip")).toHaveTextContent(formatCurrency(revenueSeries.at(-1)!.revenue));
  });

  it("lists the most recent signups", async () => {
    await setup();
    const recent = [...seedUsers].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))[0];
    expect(await screen.findByText(recent.name)).toBeInTheDocument();
  });
});
