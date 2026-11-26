import { Blocks, BellRing, GitBranch, LineChart, ShieldCheck, Workflow, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "./SectionHeading";

interface Feature {
  icon: LucideIcon;
  title: string;
  body: string;
  span?: string;
  dark?: boolean;
}

const features: Feature[] = [
  {
    icon: LineChart,
    title: "One live revenue model",
    body: "Billing, product usage and CRM stages resolve into a single customer record, so MRR, expansion and churn finally agree across every team.",
    span: "lg:col-span-2",
    dark: true,
  },
  { icon: Workflow, title: "Automation workflows", body: "When a metric crosses a line, Qubit Dynamics notifies, tasks or syncs. No glue code." },
  { icon: BellRing, title: "Early-warning alerts", body: "Catch usage dips and failed payments days before they show up as churn." },
  { icon: GitBranch, title: "Scenario forecasting", body: "Branch your plan, change pricing or headcount, and compare outcomes side by side." },
  {
    icon: ShieldCheck,
    title: "Access you can audit",
    body: "Role-based permissions, SSO and a full audit trail. Read-only by default, always.",
  },
  { icon: Blocks, title: "Connects to your stack", body: "Stripe, HubSpot, Snowflake, Segment and 40+ more, ready in minutes.", span: "lg:col-span-2" },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Features"
          title="Everything revenue teams reach for, in one place."
          description="No more tab-hopping between billing, analytics and the CRM to answer a single question."
        />
      </Reveal>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body, span = "", dark }, i) => (
          <Reveal key={title} delay={i * 60} className={span}>
            <article
              className={`group h-full rounded-3xl p-6 transition duration-300 hover:-translate-y-1 sm:p-7 ${
                dark ? "bg-ink text-white" : "bg-surface ring-1 ring-line hover:shadow-card hover:ring-fg/20"
              }`}
            >
              <span
                className={`grid size-11 place-items-center rounded-xl transition group-hover:rotate-6 ${
                  dark ? "bg-volt text-ink" : "bg-qubit-50 text-qubit-600"
                }`}
              >
                <Icon className="size-5" strokeWidth={2} />
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{title}</h3>
              <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/65" : "text-muted"}`}>{body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
