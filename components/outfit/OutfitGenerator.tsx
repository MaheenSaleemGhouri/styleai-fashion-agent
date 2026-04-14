"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { OutfitForm } from "./OutfitForm";
import { OutfitResult } from "./OutfitResult";
import { Toast, type ToastState } from "@/components/ui/Toast";
import type { OutfitResult as OutfitResultType } from "@/types";

export function OutfitGenerator() {
  const [outfit, setOutfit] = useState<OutfitResultType | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const reduced = useReducedMotion();
  const headRef = useRef<HTMLDivElement>(null);
  const headInView = useInView(headRef, { once: true, margin: "-10%", amount: 0.2 });

  function showToast(message: string, variant: "success" | "error") {
    setToast({ id: Date.now(), variant, message });
  }

  return (
    <section
      id="generator"
      className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8"
    >
      <div ref={headRef} className="mb-10 text-center">
        <motion.p
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={headInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className="font-accent text-xs uppercase tracking-[0.3em] text-brand-gold"
        >
          AI STYLIST
        </motion.p>
        <motion.h2
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 }}
          className="mt-3 font-display text-4xl text-[var(--color-text)] md:text-5xl"
        >
          Generate Your Perfect Outfit
        </motion.h2>
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.2 }}
          className="mx-auto mt-3 max-w-xl text-sm text-[var(--color-muted)]"
        >
          Tell us the occasion, vibe, and budget. We&apos;ll style a complete
          look — pieces, tips, and a color palette — in seconds.
        </motion.p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <OutfitForm
          onResult={(r) => {
            setOutfit(r);
          }}
          onError={(msg) => showToast(msg, "error")}
          onLoadingChange={setLoading}
        />
        <OutfitResult
          outfit={outfit}
          loading={loading}
          onGenerateAnother={() => setOutfit(null)}
          onSaved={showToast}
        />
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
