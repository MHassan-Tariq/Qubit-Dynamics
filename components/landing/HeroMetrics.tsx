"use client";

import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { stagger } from "@/lib/motion";

// Lives in a client component because the format functions can't be passed from a server component.
const metrics = [
  { value: 3.2, format: (n: number) => `${n.toFixed(1)}×`, label: "faster month-end close" },
  { value: 4, format: (n: number) => `<${Math.round(n)}%`, label: "forecast variance" },
  { value: 1800, format: (n: number) => `${Math.round(n).toLocaleString("en-US")}+`, label: "revenue teams" },
];

export function HeroMetrics() {
  return (
    <dl style={stagger(4, 90)} className="mt-12 grid max-w-lg animate-rise grid-cols-3 gap-6 border-t border-line pt-6">
      {metrics.map((m) => (
        <div key={m.label}>
          <dt className="sr-only">{m.label}</dt>
          <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">
            <AnimatedNumber value={m.value} format={m.format} duration={1400} />
          </dd>
          <p className="mt-1 text-xs leading-snug text-muted" aria-hidden="true">
            {m.label}
          </p>
        </div>
      ))}
    </dl>
  );
}
