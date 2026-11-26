import type { ReactNode } from "react";
import { BarChart3, ShieldCheck, Zap } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { stagger } from "@/lib/motion";

const points = [
  { icon: BarChart3, text: "One live revenue model across billing, product and CRM" },
  { icon: Zap, text: "Automations that act the moment a number moves" },
  { icon: ShieldCheck, text: "Read-only by default, with a full audit trail" },
];

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,var(--color-qubit-600),transparent_70%)] opacity-40" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 animate-orbit rounded-full border border-dashed border-white/15" />
        <div className="pointer-events-none absolute -bottom-10 -right-10 size-64 rounded-full border border-white/10" />
        <Logo tone="light" className="relative" />
        <div className="relative max-w-md">
          <h2 className="text-balance text-4xl font-semibold leading-tight tracking-[-0.03em]">See every revenue outcome before it lands.</h2>
          <ul className="mt-10 space-y-5">
            {points.map(({ icon: Icon, text }, i) => (
              <li key={text} style={stagger(i, 120, 250)} className="flex animate-slide-in items-start gap-3.5 text-white/75">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-volt">
                  <Icon className="size-[18px]" />
                </span>
                <span className="pt-1.5 leading-snug">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative max-w-md text-sm leading-relaxed text-white/55">
          “The churn alerts alone paid for the plan.” <span className="text-white/80">— Rafael Costa, Head of Growth, Lumen Labs</span>
        </p>
      </aside>

      <main className="relative flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <Logo className="lg:hidden" />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md animate-rise flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
