import { ArrowRight, CreditCard, Database, Play, TrendingUp, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

const metrics = [
  { value: "3.2×", label: "faster month-end close" },
  { value: "<4%", label: "forecast variance" },
  { value: "1,800+", label: "revenue teams" },
];

const sources = [
  { icon: CreditCard, label: "Billing", angle: 0 },
  { icon: Users, label: "CRM", angle: 120 },
  { icon: Database, label: "Warehouse", angle: 240 },
];

function OrbitGraphic() {
  return (
    <div className="@container relative mx-auto w-full max-w-[34rem]" aria-hidden="true">
      <div className="relative aspect-square">
        {/* glow */}
        <div className="absolute inset-[10%] rounded-full bg-qubit-500/25 blur-3xl" />

        {/* rings */}
        <div className="absolute inset-[3%] rounded-full border border-dashed border-fg/15" />
        <div className="absolute inset-[14%] rounded-full border border-fg/10" />
        <div className="absolute inset-[14%] animate-spin-24 rounded-full border-2 border-transparent border-t-qubit-600/70" />
        <div className="absolute inset-[22%] rounded-full bg-gradient-to-b from-surface/60 to-transparent ring-1 ring-fg/5" />

        {/* orbiting data sources */}
        <div className="absolute inset-[14%] animate-spin-24">
          {sources.map(({ icon: Icon, label, angle }) => (
            <div key={label} className="absolute inset-0" style={{ rotate: `${angle}deg` }}>
              <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" style={{ rotate: `${-angle}deg` }}>
                <div className="animate-spin-24-rev">
                  <span className="flex items-center gap-1.5 rounded-full bg-surface py-1.5 pl-2 pr-3 text-[max(0.7rem,2.2cqw)] font-medium shadow-card ring-1 ring-line">
                    <span className="grid size-[max(1.25rem,4.4cqw)] place-items-center rounded-full bg-qubit-50 text-qubit-600">
                      <Icon className="size-[60%]" strokeWidth={2.2} />
                    </span>
                    {label}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* core */}
        <div className="absolute inset-[27%] overflow-hidden rounded-full bg-gradient-to-br from-ink-3 via-ink to-ink shadow-pop ring-4 ring-white/70">
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,var(--color-qubit-600),transparent_70%)] opacity-40" />
          <div className="relative flex h-full flex-col items-center justify-center text-center text-white">
            <p className="font-mono text-[max(0.5rem,1.9cqw)] uppercase tracking-[0.18em] text-white/55">Forecast · Q1</p>
            <p className="text-[max(1.25rem,7.4cqw)] font-semibold leading-none tracking-tight">$1.24M</p>
            <svg viewBox="0 0 100 24" className="mt-[2cqw] h-[5cqw] w-[24cqw]" fill="none">
              <path d="M2 20 L18 15 L32 17 L48 9 L62 12 L78 5 L98 2" stroke="var(--color-volt)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="98" cy="2" r="3" fill="var(--color-volt)" />
            </svg>
            <p className="mt-[2cqw] inline-flex items-center gap-[1.2cqw] rounded-full bg-white/10 px-[2.4cqw] py-[0.8cqw] text-[max(0.55rem,2cqw)] text-volt">
              <span className="size-[1.4cqw] min-h-1 min-w-1 animate-pulse-dot rounded-full bg-volt" /> 92% confidence
            </p>
          </div>
        </div>

        {/* floating insight card */}
        <div className="absolute bottom-[4%] right-0 animate-float rounded-2xl bg-surface/95 p-3 pr-4 shadow-card ring-1 ring-line backdrop-blur [animation-delay:-3s]">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-success-bg text-success">
              <TrendingUp className="size-4" />
            </span>
            <div className="text-xs leading-tight">
              <p className="text-muted">Expansion</p>
              <p className="mt-0.5 font-medium text-success">+$4,200 MRR</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-grid [mask-image:radial-gradient(70%_70%_at_70%_30%,black,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_60%_at_80%_20%,var(--color-qubit-100),transparent_70%)] opacity-70" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs font-medium ring-1 ring-line">
            <span className="size-1.5 rounded-full bg-qubit-600" />
            New: Automation workflows are live
          </p>
          <h1 className="mt-6 text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
            See every revenue outcome <span className="text-qubit-600">before it lands.</span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">
            Qubit Dynamics merges billing, product and CRM data into one live revenue model, then automates the follow-up when a number moves.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/dashboard" size="lg">
              Explore the dashboard <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="#product" variant="secondary" size="lg">
              <Play className="size-4 fill-current" /> See it in action
            </ButtonLink>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
            {metrics.map((m) => (
              <div key={m.label}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{m.value}</dd>
                <p className="mt-1 text-xs leading-snug text-muted" aria-hidden="true">
                  {m.label}
                </p>
              </div>
            ))}
          </dl>
        </div>
        <OrbitGraphic />
      </div>
    </section>
  );
}
