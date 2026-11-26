import type { BillingPeriod, PricingTier } from "./types";

export function priceLabel(tier: PricingTier, period: BillingPeriod): string {
  const value = period === "annual" ? tier.annualMonthly : tier.monthly;
  return value === null ? "Custom" : `$${value}`;
}

export function annualSavingsPercent(tier: PricingTier): number {
  if (tier.monthly === null || tier.annualMonthly === null || tier.monthly === 0) return 0;
  return Math.round(((tier.monthly - tier.annualMonthly) / tier.monthly) * 100);
}
