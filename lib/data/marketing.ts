import type { FaqItem, PricingTier, Testimonial } from "../types";

export const pricingTiers: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For small teams wiring up their first pipelines.",
    monthly: 29,
    annualMonthly: 23,
    features: ["Up to 5 seats", "3 connected data sources", "Daily revenue snapshots", "Email alerts", "Community support"],
    highlighted: false,
    cta: "Start free trial",
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For revenue teams that need answers before the standup.",
    monthly: 79,
    annualMonthly: 63,
    features: [
      "Up to 25 seats",
      "Unlimited data sources",
      "Real-time revenue streams",
      "Automation workflows",
      "Role-based access",
      "Priority support",
    ],
    highlighted: true,
    cta: "Start free trial",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For orgs with compliance, scale and bespoke needs.",
    monthly: null,
    annualMonthly: null,
    features: ["Unlimited seats", "SSO & SCIM provisioning", "Dedicated environment", "Audit log export", "99.99% uptime SLA", "Named solutions engineer"],
    highlighted: false,
    cta: "Talk to sales",
  },
];

export const faqItems: FaqItem[] = [
  {
    id: "connect",
    question: "How long does it take to connect our data?",
    answer:
      "Most teams are live in under 20 minutes. Connect your billing system and warehouse with read-only credentials and Qubit Dynamics backfills up to 36 months of history automatically.",
  },
  {
    id: "security",
    question: "Is our data safe?",
    answer:
      "Data is encrypted in transit and at rest, access is read-only by default, and every action is written to an audit log. Enterprise plans add SSO, SCIM and a dedicated environment.",
  },
  {
    id: "trial",
    question: "Can I try it before paying?",
    answer: "Yes. Every paid plan starts with a 14-day free trial, no credit card required. You can invite your whole team during the trial.",
  },
  {
    id: "switch",
    question: "Can I switch plans or cancel later?",
    answer:
      "Upgrade, downgrade or cancel at any time from Settings. Annual plans are prorated if you change tiers mid-term.",
  },
  {
    id: "automation",
    question: "What can the automation workflows do?",
    answer:
      "Trigger actions from revenue signals: notify a channel when churn spikes, open a task when an account contracts, or sync a segment to your CRM.",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "t1",
    quote: "We replaced three spreadsheets and a Monday-morning ritual. Our forecast variance dropped from 14% to under 4% in one quarter.",
    name: "Dana Whitfield",
    role: "VP Finance",
    company: "Northwind Logistics",
  },
  {
    id: "t2",
    quote: "The churn alerts alone paid for the plan. We caught a pricing-page regression within the hour instead of at month-end.",
    name: "Rafael Costa",
    role: "Head of Growth",
    company: "Lumen Labs",
  },
  {
    id: "t3",
    quote: "Permissions are sane, the audit trail is real, and our security review took one call. That almost never happens.",
    name: "Mei-Ling Zhou",
    role: "CTO",
    company: "Helix Health",
  },
];
