"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZES, pageWindow, rangeLabel } from "@/lib/pagination";
import { Select } from "./Select";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const btn =
  "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-40";

export function Pagination({ page, pageSize, total, totalPages, onPageChange, onPageSizeChange }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-sm text-muted" aria-live="polite">
        {rangeLabel(page, pageSize, total)}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          <span className="hidden sm:inline">Rows</span>
          <Select aria-label="Rows per page" value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} wrapperClassName="w-20" className="h-9 rounded-lg">
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </label>

        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={`${btn} hover:bg-fg/5`}>
            <ChevronLeft className="size-4" />
          </button>
          {pageWindow(page, totalPages).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className="px-1 text-muted" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                onClick={() => onPageChange(p)}
                className={`${btn} ${p === page ? "bg-fg text-paper" : "text-muted hover:bg-fg/5 hover:text-fg"}`}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className={`${btn} hover:bg-fg/5`}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
