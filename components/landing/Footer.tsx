import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";

const groups = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "mailto:hello@qubitdynamics.io" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Security", href: "#" },
    ],
  },
];

const social = ["LinkedIn", "X", "GitHub"];

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink-2 p-8 ring-1 ring-white/10 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ready to see your revenue in superposition?</h2>
            <p className="mt-2 text-white/60">Create a free account, or log in with the demo account.</p>
          </div>
          <ButtonLink href="/signup" variant="volt" size="lg">
            Get started free
          </ButtonLink>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-sm leading-relaxed text-white/55">
              Revenue intelligence that unifies your data and automates the follow-up.
            </p>
          </div>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-white/40">{g.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-white/70 transition hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-6 text-sm text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Qubit Dynamics, Inc. All rights reserved.</p>
          <ul className="flex gap-5">
            {social.map((s) => (
              <li key={s}>
                <a href="#" className="transition hover:text-white">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
