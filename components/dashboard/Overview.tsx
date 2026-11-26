"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DollarSign, Percent, TrendingUp, Users } from "lucide-react";
import { formatCurrency, formatDate, formatPercent, summarize } from "@/lib/metrics";
import { sliceRange } from "@/lib/metrics";
import { StatCard } from "./StatCard";
import { RevenueChart } from "./RevenueChart";
import { Avatar } from "./Avatar";
import { StatusBadge } from "@/components/ui/Badge";
import { useDashboard } from "./DashboardProvider";

const RANGES = [6, 12] as const;
type Range = (typeof RANGES)[number];

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-fg/5 ${className}`} />;
}

export function Overview() {
  const { users, revenue, loading } = useDashboard();
  const [months, setMonths] = useState<Range>(12);

  const summary = useMemo(() => summarize(revenue, users, months), [revenue, users, months]);
  const points = useMemo(() => sliceRange(revenue, months), [revenue, months]);
  const hasPrevious = revenue.length > months;
  const recent = useMemo(() => [...users].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5), [users]);

  if (loading) {
    return (
      <div aria-busy="true" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          icon={DollarSign}
          value={formatCurrency(summary.totalRevenue)}
          trend={hasPrevious ? summary.revenueTrend : undefined}
          hint={hasPrevious ? `vs previous ${months} months` : `Last ${months} months`}
        />
        <StatCard label="Active users" icon={Users} value={String(summary.activeUsers)} hint={`of ${summary.totalUsers} total seats`} />
        <StatCard label="Retention" icon={Percent} value={formatPercent(summary.retention)} hint={`Churn ${formatPercent(100 - summary.retention)}`} />
        <StatCard
          label="Monthly growth"
          icon={TrendingUp}
          value={`${summary.monthlyGrowth >= 0 ? "+" : ""}${formatPercent(summary.monthlyGrowth)}`}
          trend={summary.monthlyGrowth}
          hint="vs last month"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section aria-labelledby="revenue-heading" className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="revenue-heading" className="text-lg font-semibold tracking-tight">
                Revenue analytics
              </h2>
              <p className="text-sm text-muted">Monthly recurring revenue. Hover a month for detail.</p>
            </div>
            <div role="group" aria-label="Timeframe" className="flex rounded-full bg-paper p-1 ring-1 ring-line">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={months === r}
                  onClick={() => setMonths(r)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${months === r ? "bg-fg text-paper" : "text-muted hover:text-fg"}`}
                >
                  {r}M
                </button>
              ))}
            </div>
          </div>
          <RevenueChart points={points} />
        </section>

        <section aria-labelledby="recent-heading" className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent-heading" className="text-lg font-semibold tracking-tight">
              Recent signups
            </h2>
            <Link href="/dashboard/users" className="text-sm font-medium text-qubit-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {recent.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-3">
                <Avatar name={u.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-muted">Joined {formatDate(u.joinedAt)}</p>
                </div>
                <StatusBadge value={u.status} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
