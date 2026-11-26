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
import { Card } from "@/components/ui/Card";
import { stagger } from "@/lib/motion";
import { useRevenue, useUserSummary } from "@/lib/queries";

const RANGES = [6, 12] as const;
type Range = (typeof RANGES)[number];

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-fg/5 ${className}`} />;
}

export function Overview() {
  const revenueQuery = useRevenue();
  const usersQuery = useUserSummary();
  const [months, setMonths] = useState<Range>(12);
  const revenue = useMemo(() => revenueQuery.data ?? [], [revenueQuery.data]);
  const counts = usersQuery.data;

  const summary = useMemo(() => summarize(revenue, { active: counts?.active ?? 0, total: counts?.total ?? 0 }, months), [revenue, counts, months]);
  const points = useMemo(() => sliceRange(revenue, months), [revenue, months]);
  const hasPrevious = revenue.length > months;
  const recent = counts?.recent ?? [];

  if (revenueQuery.isError || usersQuery.isError) {
    return (
      <Card padding="lg" className="text-center">
        <p className="font-medium">Couldn&apos;t load the dashboard</p>
        <button type="button" className="mt-3 text-sm font-medium text-qubit-600 hover:underline" onClick={() => { void revenueQuery.refetch(); void usersQuery.refetch(); }}>
          Try again
        </button>
      </Card>
    );
  }

  if (revenueQuery.isPending || usersQuery.isPending) {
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
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div style={stagger(0)} className="animate-rise"><StatCard
          label="Total revenue"
          icon={DollarSign}
          value={summary.totalRevenue}
          format={formatCurrency}
          trend={hasPrevious ? summary.revenueTrend : undefined}
          hint={hasPrevious ? `vs previous ${months} months` : `Last ${months} months`}
        /></div>
        <div style={stagger(1)} className="animate-rise"><StatCard label="Active users" icon={Users} value={summary.activeUsers} format={(n) => String(Math.round(n))} hint={`of ${summary.totalUsers} total seats`} /></div>
        <div style={stagger(2)} className="animate-rise"><StatCard label="Retention" icon={Percent} value={summary.retention} format={(n) => formatPercent(n)} hint={`Churn ${formatPercent(100 - summary.retention)}`} /></div>
        <div style={stagger(3)} className="animate-rise"><StatCard
          label="Monthly growth"
          icon={TrendingUp}
          value={summary.monthlyGrowth}
          format={(n) => `${n >= 0 ? "+" : ""}${formatPercent(n)}`}
          trend={summary.monthlyGrowth}
          hint="vs last month"
        /></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card as="section" padding="lg" aria-labelledby="revenue-heading">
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
        </Card>

        <Card as="section" padding="lg" aria-labelledby="recent-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent-heading" className="text-lg font-semibold tracking-tight">
              Recent signups
            </h2>
            <Link href="/dashboard/users" className="text-sm font-medium text-qubit-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {recent.map((u, i) => (
              <li key={u.id} style={stagger(i, 80, 300)} className="flex animate-slide-in items-center gap-3 py-3.5">
                <Avatar name={u.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-muted">Joined {formatDate(u.joinedAt)}</p>
                </div>
                <StatusBadge value={u.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
