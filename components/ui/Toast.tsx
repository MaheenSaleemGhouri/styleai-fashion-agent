"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect } from "react";

export type ToastVariant = "success" | "error";

export interface ToastState {
  id: number;
  variant: ToastVariant;
  message: string;
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ toast, onDismiss, durationMs = 3000 }: ToastProps) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss, durationMs]);

  const Icon = toast?.variant === "error" ? XCircle : CheckCircle2;
  const accent =
    toast?.variant === "error"
      ? "border-red-500/40 text-red-200"
      : "border-brand-gold/40 text-[var(--color-text)]";

  return (
    <div
      className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className={`pointer-events-auto flex items-center gap-3 rounded-full border px-5 py-3 shadow-lg backdrop-blur bg-[var(--color-surface)]/90 ${accent}`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            <span className="text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
