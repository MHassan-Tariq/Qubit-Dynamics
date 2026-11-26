export const PAGE_SIZES = [5, 10, 20, 50] as const;

/** Page numbers to render: first, last, current ±1, with "…" for gaps (a single missing page is shown, not hidden). */
export function pageWindow(current: number, total: number): (number | "…")[] {
  const wanted = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined) {
      if (p - prev === 2) out.push(prev + 1);
      else if (p - prev > 2) out.push("…");
    }
    out.push(p);
  });
  return out;
}

export function rangeLabel(page: number, pageSize: number, total: number): string {
  if (total === 0) return "No results";
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return `Showing ${from}–${to} of ${total}`;
}
