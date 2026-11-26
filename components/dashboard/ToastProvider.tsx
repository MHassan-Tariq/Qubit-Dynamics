"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export interface Toast {
  id: number;
  message: string;
  tone: "success" | "danger";
  undo?: () => void | Promise<void>;
}

interface ToastContextValue {
  toast: Toast | null;
  notify: (message: string, tone?: Toast["tone"], undo?: Toast["undo"]) => void;
  dismiss: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const nextId = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback((message: string, tone: Toast["tone"] = "success", undo?: Toast["undo"]) => {
    clearTimeout(timer.current);
    nextId.current += 1;
    setToast({ id: nextId.current, message, tone, undo });
    timer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  const value = useMemo(() => ({ toast, notify, dismiss }), [toast, notify, dismiss]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
