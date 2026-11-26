"use client";

import { useId, useState } from "react";
import type { RevenuePoint } from "@/lib/types";
import { formatCompact, formatCurrency, monthLabel, percentChange } from "@/lib/metrics";

const GRID_LINES = 4;

/** Hand-rolled SVG area chart: line + gradient in SVG, hover targets and labels in HTML so text never distorts. */
export function RevenueChart({ points }: { points: RevenuePoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();
  const n = points.length;

  const values = points.map((p) => p.revenue);
  const step = 10000;
  const lo = Math.floor(Math.min(...values) / step) * step;
  const hi = Math.ceil(Math.max(...values) / step) * step;
  const range = hi - lo || step;

  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - ((v - lo) / range) * 100;

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(2)},${y(p.revenue).toFixed(2)}`).join(" ");
  const area = `${line} L${x(n - 1)},100 L${x(0)},100 Z`;
  const ticks = Array.from({ length: GRID_LINES + 1 }, (_, i) => lo + (range / GRID_LINES) * i);

  const current = active === null ? null : points[active];
  const prev = active !== null && active > 0 ? points[active - 1] : null;

  return (
    <div className="flex gap-3">
      <div className="relative h-64 w-10 shrink-0 font-mono text-[11px] text-muted sm:h-72" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(t)}%` }}>
            {formatCompact(t)}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div className="relative h-64 sm:h-72">
          <svg key={`${points[0]?.month}-${n}`} viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full animate-wipe overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-qubit-600)" stopOpacity="0.25" />
                <stop offset="1" stopColor="var(--color-qubit-600)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <line key={t} x1="0" x2="100" y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray={t === lo ? undefined : "3 4"} />
            ))}
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} fill="none" stroke="var(--color-qubit-600)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {active !== null && <line x1={x(active)} x2={x(active)} y1="0" y2="100" stroke="var(--color-fg)" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
          </svg>

          {points.map((p, i) => (
            <button
              key={p.month}
              type="button"
              data-testid="chart-point"
              aria-label={`${monthLabel(p.month, "long")}: ${formatCurrency(p.revenue)}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="absolute inset-y-0 cursor-crosshair rounded-none outline-none focus-visible:bg-qubit-600/5"
              style={{ left: `${(i / n) * 100}%`, width: `${100 / n}%` }}
            >
              <span
                aria-hidden="true"
                className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-qubit-600 bg-surface transition-transform duration-150 ${active === i ? "scale-150" : "scale-0 sm:scale-75"}`}
                style={{ left: "50%", top: `${y(p.revenue)}%` }}
              />
            </button>
          ))}

          {current && active !== null && (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-10 w-40 animate-fade rounded-xl bg-ink px-3 py-2.5 text-white shadow-pop"
              style={{
                left: `clamp(5rem, ${x(active)}%, calc(100% - 5rem))`,
                top: `${y(current.revenue)}%`,
                transform: "translate(-50%, calc(-100% - 14px))",
              }}
            >
              <p className="font-mono text-[11px] text-white/55">{monthLabel(current.month, "long")}</p>
              <p className="text-base font-semibold">{formatCurrency(current.revenue)}</p>
              {prev && (
                <p className={`text-xs ${current.revenue >= prev.revenue ? "text-volt" : "text-red-300"}`}>
                  {percentChange(current.revenue, prev.revenue) >= 0 ? "+" : ""}
                  {percentChange(current.revenue, prev.revenue).toFixed(1)}% vs prior month
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-2 flex font-mono text-[11px] text-muted" aria-hidden="true">
          {points.map((p) => (
            <span key={p.month} className="min-w-0 flex-1 truncate text-center">
              {monthLabel(p.month)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
