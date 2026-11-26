import { Reveal } from "@/components/ui/Reveal";

const steps = [
  { title: "Connect", body: "Link billing, CRM and your warehouse with read-only credentials. Takes about 20 minutes." },
  { title: "Unify", body: "We resolve accounts across systems and backfill 36 months of history into one model." },
  { title: "Forecast", body: "Live dashboards and scenario branches show where revenue is heading, and why." },
  { title: "Automate", body: "Turn signals into action: alerts, tasks and CRM syncs that run while you sleep." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-ink py-24 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-volt">How it works</p>
          <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl lg:text-[2.75rem]">
            From scattered data to a running system in an afternoon.
          </h2>
        </Reveal>

        <Reveal variant="bare">
        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="absolute left-[22px] top-6 h-[calc(100%-3rem)] w-px bg-white/10 sm:hidden" aria-hidden="true" />
          <div className="draw-x absolute left-6 right-6 top-[22px] hidden h-px bg-gradient-to-r from-volt/60 via-white/15 to-transparent lg:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 100} className="relative pl-14 sm:pl-0">
                <span style={{ "--reveal-delay": `${300 + i * 150}ms` } as React.CSSProperties} className="pop-in absolute left-0 top-0 grid size-11 place-items-center rounded-full bg-ink-3 font-mono text-sm text-volt ring-1 ring-white/15 sm:static">
                  0{i + 1}
                </span>
                <h3 className="text-xl font-semibold tracking-tight sm:mt-6">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/60">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        </Reveal>
      </div>
    </section>
  );
}
