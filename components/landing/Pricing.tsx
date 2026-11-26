"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { pricingTiers } from "@/lib/data/marketing";
import { annualSavingsPercent, priceLabel } from "@/lib/pricing";
import type { BillingPeriod } from "@/lib/types";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "./SectionHeading";

const maxSavings = Math.max(...pricingTiers.map(annualSavingsPercent));

export function Pricing() {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Reveal>
        <SectionHeading
          align="center"
          eyebrow="Pricing"
          title="Simple plans that scale with your pipeline."
          description="Every paid plan starts with a 14-day free trial. No credit card required."
        />
        <div role="group" aria-label="Billing period" className="mx-auto mt-8 flex w-fit rounded-full bg-surface p-1 ring-1 ring-line">
          {(["monthly", "annual"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition ${
                period === p ? "bg-fg text-paper" : "text-muted hover:text-fg"
              }`}
            >
              {p === "annual" ? "Annual" : "Monthly"}
              {p === "annual" && (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${period === p ? "bg-volt text-ink" : "bg-volt/60 text-ink"}`}>
                  Save {maxSavings}%
                </span>
              )}
            </button>
          ))}
        </div>
      </Reveal>

      <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
        {pricingTiers.map((tier, i) => {
          const price = priceLabel(tier, period);
          const dark = tier.highlighted;
          return (
            <Reveal key={tier.id} delay={i * 80}>
              <article
                aria-label={`${tier.name} plan`}
                className={`relative flex h-full flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1 ${
                  dark ? "animate-glow bg-ink text-white shadow-pop ring-1 ring-qubit-500/60 lg:-my-3 lg:py-10" : "bg-surface ring-1 ring-line hover:shadow-card"
                }`}
              >
                {dark && (
                  <span className="absolute -top-3 left-7 rounded-full bg-volt px-3 py-1 text-xs font-semibold text-ink">Most popular</span>
                )}
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                <p className={`mt-1 min-h-10 text-sm ${dark ? "text-white/60" : "text-muted"}`}>{tier.tagline}</p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span key={`${tier.id}-${period}`} className="inline-block animate-swap text-5xl font-semibold tracking-tight">
                    {price}
                  </span>
                  {price !== "Custom" && <span className={`text-sm ${dark ? "text-white/50" : "text-muted"}`}>/ seat / mo</span>}
                </p>
                <p className={`mt-1 h-5 text-xs ${dark ? "text-white/50" : "text-muted"}`}>
                  {price === "Custom" ? "Volume pricing" : period === "annual" ? "Billed annually" : "Billed monthly"}
                </p>
                <ButtonLink href={tier.id === "enterprise" ? "#faq" : "/signup"} variant={dark ? "volt" : "secondary"} className="mt-6 w-full">
                  {tier.cta}
                </ButtonLink>
                <ul className={`mt-7 space-y-3 border-t pt-7 text-sm ${dark ? "border-white/10" : "border-line"}`}>
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check className={`mt-0.5 size-4 shrink-0 ${dark ? "text-volt" : "text-qubit-600"}`} strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
