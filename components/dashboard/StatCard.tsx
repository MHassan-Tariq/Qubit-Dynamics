import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

interface StatCardProps {
  label: string;
  value: number;
  format: (n: number) => string;
  icon: LucideIcon;
  /** Percent change; omit to hide the trend pill. */
  trend?: number;
  hint: string;
}

export function StatCard({ label, value, format, icon: Icon, trend, hint }: StatCardProps) {
  const up = (trend ?? 0) >= 0;
  return (
    <div
      role="group"
      aria-label={label}
      className="h-full rounded-2xl bg-surface p-5 ring-1 ring-line transition duration-200 hover:-translate-y-1 hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-qubit-50 text-qubit-600">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight">
        <AnimatedNumber value={value} format={format} />
      </p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {trend !== undefined && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium ${up ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}
          >
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
        <span className="text-muted">{hint}</span>
      </div>
    </div>
  );
}
