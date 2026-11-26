"use client";

import { useMemo, useState } from "react";
import { BarChart3, Users, Zap, Settings, TrendingUp } from "lucide-react";
import { revenueSeries } from "@/lib/data/revenue";
import { formatCompact, formatCurrency, percentChange } from "@/lib/metrics";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { stagger } from "@/lib/motion";

type MetricKey = "revenue" | "newCustomers" | "churned";

const tabs: { key: MetricKey; label: string; money: boolean }[] = [
  { key: "revenue", label: "Revenue", money: true },
  { key: "newCustomers", label: "New customers", money: false },
  { key: "churned", label: "Churn", money: false },
];

const activity = [
  { dot: "bg-success", text: "Expansion detected", meta: "Northwind · +$4.2K MRR", time: "2m" },
  { dot: "bg-warning", text: "Usage dip flagged", meta: "Helix Health · −18%", time: "14m" },
  { dot: "bg-qubit-600", text: "Workflow ran", meta: "Notified #revenue-ops", time: "31m" },
  { dot: "bg-success", text: "Trial converted", meta: "Lumen Labs · Growth", time: "1h" },
];

function MiniChart({ values, tone }: { values: number[]; tone: "revenue" | "other" }) {
  const w = 600;
  const h = 180;
  const max = Math.max(...values) * 1.1;
  const min = Math.min(...values) * 0.85;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - ((v - min) / (max - min)) * h] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  const stroke = tone === "revenue" ? "var(--color-volt)" : "var(--color-qubit-400)";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="anim-on-view h-full w-full animate-wipe" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="mini-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.35" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#mini-fill)" />
      <path d={line} fill="none" stroke={stroke} strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ProductPreview() {
  const [metric, setMetric] = useState<MetricKey>("revenue");
  const active = tabs.find((t) => t.key === metric)!;
  const values = useMemo(() => revenueSeries.map((p) => p[metric]), [metric]);
  const last = values.at(-1) ?? 0;
  const change = percentChange(last, values.at(-2) ?? 0);
  const fmt = (n: number) => (active.money ? formatCurrency(n) : String(n));

  return (
    <section id="product" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <Reveal>
        <div className="overflow-hidden rounded-[28px] bg-ink-2 p-2 shadow-pop ring-1 ring-ink-3 sm:p-3">
          <div className="flex items-center gap-2 px-3 py-2.5">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="ml-3 hidden rounded-full bg-white/5 px-3 py-1 font-mono text-[11px] text-white/50 sm:block">app.qubitdynamics.io/overview</span>
          </div>

          <div className="grid overflow-hidden rounded-2xl bg-ink text-white md:grid-cols-[168px_1fr]">
            <aside className="hidden flex-col gap-1 border-r border-white/5 p-4 text-sm md:flex">
              {[
                { icon: BarChart3, label: "Overview", on: true },
                { icon: Users, label: "Users" },
                { icon: Zap, label: "Workflows" },
                { icon: Settings, label: "Settings" },
              ].map(({ icon: Icon, label, on }) => (
                <span key={label} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${on ? "bg-white/10 text-white" : "text-white/50"}`}>
                  <Icon className="size-4" /> {label}
                </span>
              ))}
            </aside>

            <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[1.6fr_1fr]">
              <Reveal variant="bare" threshold={0.3} className="rounded-xl bg-ink-2 p-4 ring-1 ring-white/5 sm:p-5">
                <div role="group" aria-label="Preview metric" className="flex flex-wrap gap-1.5">
                  {tabs.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      aria-pressed={metric === t.key}
                      onClick={() => setMetric(t.key)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        metric === t.key ? "bg-white text-ink" : "text-white/60 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">Nov 2026</p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
                      <AnimatedNumber value={last} format={(n) => fmt(Math.round(n))} duration={800} />
                    </p>
                  </div>
                  <p className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs text-volt">
                    <TrendingUp className="size-3.5" /> {change >= 0 ? "+" : ""}
                    {change.toFixed(1)}% MoM
                  </p>
                </div>
                <div className="mt-4 h-40 sm:h-48">
                  <MiniChart key={metric} values={values} tone={metric === "revenue" ? "revenue" : "other"} />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[10px] text-white/30">
                  <span>Dec</span>
                  <span>Jun</span>
                  <span>Nov</span>
                </div>
              </Reveal>

              <Reveal variant="bare" threshold={0.3} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-ink-2 p-4 ring-1 ring-white/5">
                    <p className="text-xs text-white/50">Run-rate</p>
                    <p className="mt-1 text-xl font-semibold">
                      <AnimatedNumber value={revenueSeries.at(-1)!.revenue * 12} format={(n) => formatCompact(Math.round(n))} duration={1200} />
                    </p>
                  </div>
                  <div className="rounded-xl bg-ink-2 p-4 ring-1 ring-white/5">
                    <p className="text-xs text-white/50">Retention</p>
                    <p className="mt-1 text-xl font-semibold">
                      <AnimatedNumber value={98.1} format={(n) => `${n.toFixed(1)}%`} duration={1200} />
                    </p>
                  </div>
                </div>
                <div className="rounded-xl bg-ink-2 p-4 ring-1 ring-white/5">
                  <p className="mb-3 text-xs font-medium text-white/50">Live activity</p>
                  <ul className="space-y-3">
                    {activity.map((a, i) => (
                      <li key={a.text} style={stagger(i, 130, 250)} className="anim-on-view flex animate-slide-in items-start gap-3 text-sm">
                        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${a.dot} ${i === 0 ? "animate-pulse-dot" : ""}`} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{a.text}</p>
                          <p className="truncate text-xs text-white/40">{a.meta}</p>
                        </div>
                        <span className="font-mono text-[11px] text-white/30">{a.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
