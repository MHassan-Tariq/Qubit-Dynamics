"use client";

import { CheckCircle2, Trash2, X } from "lucide-react";
import { useDashboard } from "./DashboardProvider";

export function Toaster() {
  const { toast, dismissToast } = useDashboard();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex animate-pop items-center gap-3 rounded-2xl bg-ink py-3 pl-4 pr-2 text-sm text-white shadow-pop ring-1 ring-white/10"
        >
          {toast.tone === "success" ? <CheckCircle2 className="size-4 text-volt" /> : <Trash2 className="size-4 text-white/70" />}
          <span>{toast.message}</span>
          {toast.undo && (
            <button type="button" onClick={toast.undo} className="rounded-lg px-2.5 py-1 font-medium text-volt transition hover:bg-white/10">
              Undo
            </button>
          )}
          <button type="button" onClick={dismissToast} aria-label="Dismiss notification" className="grid size-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
