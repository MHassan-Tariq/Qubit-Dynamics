import { testimonials } from "@/lib/data/marketing";
import type { Testimonial } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "./SectionHeading";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

function Person({ t, light }: { t: Testimonial; light?: boolean }) {
  return (
    <figcaption className="mt-6 flex items-center gap-3">
      <span className={`grid size-10 place-items-center rounded-full text-sm font-semibold ${light ? "bg-volt text-ink" : "bg-qubit-50 text-qubit-700"}`}>
        {initials(t.name)}
      </span>
      <span className="text-sm">
        <span className="block font-medium">{t.name}</span>
        <span className={light ? "text-white/55" : "text-muted"}>
          {t.role}, {t.company}
        </span>
      </span>
    </figcaption>
  );
}

export function Testimonials() {
  const [featured, ...rest] = testimonials;
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <Reveal>
        <SectionHeading eyebrow="Customers" title="Teams that stopped guessing." />
      </Reveal>
      <div className="mt-12 grid gap-5 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <figure className="flex h-full flex-col justify-between rounded-3xl bg-qubit-600 p-8 text-white transition duration-300 hover:-translate-y-1 sm:p-10">
            <blockquote className="text-balance text-2xl font-medium leading-snug tracking-tight sm:text-[1.9rem]">“{featured.quote}”</blockquote>
            <Person t={featured} light />
          </figure>
        </Reveal>
        <div className="grid gap-5 lg:col-span-2">
          {rest.map((t, i) => (
            <Reveal key={t.id} delay={(i + 1) * 100}>
              <figure className="h-full rounded-3xl bg-surface p-7 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-card">
                <blockquote className="text-pretty leading-relaxed">“{t.quote}”</blockquote>
                <Person t={t} />
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
