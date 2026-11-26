"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { faqItems } from "@/lib/data/marketing";
import { Reveal } from "@/components/ui/Reveal";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(null);
  const uid = useId();

  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
      <Reveal>
        <SectionHeading eyebrow="FAQ" title="Questions, answered." description="Can't find what you need? Write to hello@qubitdynamics.io and a human will reply within a day." />
      </Reveal>
      <Reveal delay={100}>
        <Card padding="none" className="divide-y divide-line">
          {faqItems.map((item) => {
            const open = openId === item.id;
            const panelId = `${uid}-${item.id}`;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left font-medium transition hover:text-qubit-600"
                  >
                    {item.question}
                    <Plus className={`size-5 shrink-0 text-muted transition duration-300 ${open ? "rotate-45 text-qubit-600" : ""}`} />
                  </button>
                </h3>
                {/* Height animates 0 → content via grid rows (see .faq-panel); visibility keeps closed answers out of focus and screen readers. */}
                <div id={panelId} role="region" aria-label={item.question} data-open={open} style={{ visibility: open ? "visible" : "hidden" }} className="faq-panel">
                  <div>
                    <p className="max-w-prose px-6 pb-6 leading-relaxed text-muted">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      </Reveal>
    </section>
  );
}
