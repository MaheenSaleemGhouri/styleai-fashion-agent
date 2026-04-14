"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bookmark, RefreshCcw, Shirt } from "lucide-react";
import type { OutfitResult as OutfitResultType } from "@/types";
import { saveLook } from "@/lib/wardrobe";
import { OutfitVisuals } from "./OutfitVisuals";

interface OutfitResultProps {
  outfit: OutfitResultType | null;
  loading?: boolean;
  onGenerateAnother: () => void;
  onSaved: (message: string, variant: "success" | "error") => void;
}

function SkeletonBar({ className }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-2xl ${className ?? ""}`} />;
}

export function OutfitResult({
  outfit,
  loading,
  onGenerateAnother,
  onSaved,
}: OutfitResultProps) {
  const reduced = useReducedMotion();

  if (loading && !outfit) {
    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className="rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] p-6 md:p-8"
      >
        <SkeletonBar className="mb-3 h-3 w-24" />
        <SkeletonBar className="mb-6 h-8 w-2/3" />
        <SkeletonBar className="mb-6 aspect-square w-full" />
        <div className="space-y-3">
          <SkeletonBar className="h-14 w-full" />
          <SkeletonBar className="h-14 w-full" />
          <SkeletonBar className="h-14 w-5/6" />
          <SkeletonBar className="h-14 w-3/4" />
        </div>
        <div className="mt-6 flex gap-3">
          <SkeletonBar className="h-10 w-10 rounded-full" />
          <SkeletonBar className="h-10 w-10 rounded-full" />
          <SkeletonBar className="h-10 w-10 rounded-full" />
          <SkeletonBar className="h-10 w-10 rounded-full" />
        </div>
      </div>
    );
  }

  if (!outfit) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-text)]/15 p-8 text-center text-sm text-[var(--color-muted)]">
        <Shirt className="mb-3 h-8 w-8 text-brand-gold/70" aria-hidden />
        Your generated outfit will appear here.
      </div>
    );
  }

  function handleSave() {
    if (!outfit) return;
    const result = saveLook(outfit);
    if (result.ok) {
      onSaved("Saved to your wardrobe.", "success");
      window.dispatchEvent(new CustomEvent("wardrobe:update"));
    } else if (result.reason === "quota_exceeded") {
      onSaved("Wardrobe is full — delete a look to add this one.", "error");
    } else {
      onSaved("Could not save look.", "error");
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={outfit.outfitName}
        initial={reduced ? false : { opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, x: -30 }}
        transition={{ duration: reduced ? 0 : 0.5 }}
        className="rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] p-6 md:p-8"
      >
        <header className="mb-6">
          <motion.p
            initial={reduced ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.5 }}
            className="text-xs font-accent uppercase tracking-[0.2em] text-brand-gold"
          >
            {outfit.occasion}
          </motion.p>
          <h3 className="mt-2 font-display text-3xl text-[var(--color-text)]">
            {outfit.outfitName}
          </h3>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Estimated total: {outfit.totalEstimatedCost}
          </p>
        </header>

        <OutfitVisuals outfit={outfit} />

        <section className="mb-6 space-y-3">
          <h4 className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            Pieces
          </h4>
          <ul className="space-y-2">
            {outfit.pieces.map((piece, idx) => (
              <motion.li
                key={`${piece.item}-${idx}`}
                initial={reduced ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.3,
                  delay: reduced ? 0 : idx * 0.1,
                }}
                className="flex items-start gap-3 rounded-2xl bg-[var(--color-bg)] p-3"
              >
                <Shirt
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold"
                  aria-hidden
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--color-text)]">
                    {piece.item}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {piece.color} · {piece.brand} · {piece.priceRange}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>

        <section className="mb-6">
          <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            Styling tips
          </h4>
          <ul className="space-y-2 text-sm text-[var(--color-text)]">
            {outfit.stylingTips.map((tip, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-brand-gold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-6">
          <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            Color palette
          </h4>
          <div className="flex flex-wrap gap-3">
            {outfit.colorPalette.map((color, idx) => (
              <motion.span
                key={`${color}-${idx}`}
                title={color}
                aria-label={`Palette color ${color}`}
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  delay: reduced ? 0 : idx * 0.08,
                }}
                className="h-10 w-10 rounded-full border border-[var(--color-text)]/10 shadow-sm"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <motion.button
            type="button"
            onClick={handleSave}
            whileHover={reduced ? undefined : { scale: 1.04 }}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            className="btn-bounce flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-medium text-[#0a0a0a] transition-colors duration-300 hover:bg-brand-goldSoft"
          >
            <Bookmark className="h-4 w-4" aria-hidden />
            Save to Wardrobe
          </motion.button>
          <button
            type="button"
            onClick={onGenerateAnother}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--color-text)]/15 px-5 py-3 text-sm font-medium text-[var(--color-text)] transition-colors duration-300 hover:border-brand-gold"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden />
            Generate Another
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
