import type { HTMLAttributes } from "react";

type Padding = "none" | "md" | "lg";
type Radius = "2xl" | "3xl";

const paddings: Record<Padding, string> = { none: "", md: "p-5", lg: "p-5 sm:p-7" };
const radii: Record<Radius, string> = { "2xl": "rounded-2xl", "3xl": "rounded-3xl" };

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article";
  padding?: Padding;
  radius?: Radius;
}

/** The standard surface used across the app: soft border, theme-aware background. */
export function Card({ as: Tag = "div", padding = "md", radius = "3xl", className = "", ...rest }: CardProps) {
  return <Tag className={`${radii[radius]} bg-surface ring-1 ring-line ${paddings[padding]} ${className}`} {...rest} />;
}
