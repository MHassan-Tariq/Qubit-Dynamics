import type { CSSProperties } from "react";

/** Inline style that delays an entrance animation: item 0 starts first, item 1 a `step` later, and so on. */
export const stagger = (index: number, step = 60, base = 0): CSSProperties => ({ animationDelay: `${base + index * step}ms` });
