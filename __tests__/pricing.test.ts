import { priceLabel, annualSavingsPercent } from "@/lib/pricing";
import type { PricingTier } from "@/lib/types";

const growth: PricingTier = { id: "g", name: "Growth", tagline: "", monthly: 49, annualMonthly: 39, features: [], highlighted: true, cta: "Go" };
const enterprise: PricingTier = { ...growth, id: "e", name: "Enterprise", monthly: null, annualMonthly: null };

describe("pricing", () => {
  it("shows the price for the selected billing period", () => {
    expect(priceLabel(growth, "monthly")).toBe("$49");
    expect(priceLabel(growth, "annual")).toBe("$39");
  });
  it("shows Custom for contact-sales tiers", () => {
    expect(priceLabel(enterprise, "annual")).toBe("Custom");
  });
  it("computes annual savings", () => {
    expect(annualSavingsPercent(growth)).toBe(20);
    expect(annualSavingsPercent(enterprise)).toBe(0);
  });
});
