"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { SavedLookCard } from "./SavedLookCard";
import { Toast, type ToastState } from "@/components/ui/Toast";
import { deleteLook, readWardrobe } from "@/lib/wardrobe";
import type { SavedLook } from "@/types";

export function WardrobeSection() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headInView = useInView(sectionRef, { once: true, margin: "-10%", amount: 0.2 });
  const [looks, setLooks] = useState<SavedLook[]>([]);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const refresh = useCallback(() => {
    setLooks(readWardrobe());
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();

    function onUpdate() {
      refresh();
    }
    function onStorage(e: StorageEvent) {
      if (e.key === "styleai_wardrobe") refresh();
    }
    window.addEventListener("wardrobe:update", onUpdate);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("wardrobe:update", onUpdate);
      window.removeEventListener("storage", onStorage);
    };
  }, [refresh]);

  function handleDelete(id: string) {
    const ok = deleteLook(id);
    if (ok) {
      refresh();
      setToast({ id: Date.now(), variant: "success", message: "Look removed." });
    } else {
      setToast({
        id: Date.now(),
        variant: "error",
        message: "Could not remove look.",
      });
    }
  }

  return (
    <section
      id="wardrobe"
      ref={sectionRef}
      className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8"
    >
      <div className="mb-10 text-center">
        <motion.p
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={headInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className="font-accent text-xs uppercase tracking-[0.3em] text-brand-gold"
        >
          YOUR COLLECTION
        </motion.p>
        <motion.h2
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 }}
          className="mt-3 font-display text-4xl text-[var(--color-text)] md:text-5xl"
        >
          Virtual Wardrobe
        </motion.h2>
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.2 }}
          className="mx-auto mt-3 max-w-xl text-sm text-[var(--color-muted)]"
        >
          Looks you save live here — locally, privately, on this device.
        </motion.p>
      </div>

      {mounted && looks.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-text)]/15 p-12 text-center">
          <Bookmark className="mb-3 h-8 w-8 text-brand-gold/70" aria-hidden />
          <p className="text-sm text-[var(--color-muted)]">
            Your wardrobe is empty. Generate a look above and tap
            <span className="mx-1 font-medium text-[var(--color-text)]">
              Save to Wardrobe
            </span>
            to start your collection.
          </p>
        </div>
      )}

      {mounted && looks.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((look, idx) => (
            <SavedLookCard
              key={look.id}
              look={look}
              index={idx}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
