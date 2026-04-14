"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Trash2 } from "lucide-react";
import type { SavedLook } from "@/types";

interface SavedLookCardProps {
  look: SavedLook;
  index?: number;
  onDelete: (id: string) => void;
}

export function SavedLookCard({ look, index = 0, onDelete }: SavedLookCardProps) {
  const reduced = useReducedMotion();
  const { outfit, savedAt } = look;
  const savedDate = new Date(savedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: reduced ? 0 : 0.5,
        delay: reduced ? 0 : index * 0.08,
      }}
      whileHover={reduced ? undefined : { y: -4, scale: 1.02 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)]"
    >
      <div className="flex h-32 items-center gap-2 bg-[var(--color-bg)] px-5">
        {outfit.colorPalette.slice(0, 5).map((color, idx) => (
          <span
            key={`${color}-${idx}`}
            className="h-12 w-12 rounded-full border border-[var(--color-text)]/10 shadow-sm"
            style={{ backgroundColor: color }}
            aria-hidden
          />
        ))}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-accent text-xs uppercase tracking-wider text-brand-gold">
          {outfit.occasion}
        </p>
        <h3 className="mt-2 font-display text-lg text-[var(--color-text)]">
          {outfit.outfitName}
        </h3>
        <p className="mt-1 text-xs text-[var(--color-muted)]">
          Saved {savedDate} · {outfit.totalEstimatedCost}
        </p>

        <ul className="mt-3 flex-1 space-y-1 text-xs text-[var(--color-muted)]">
          {outfit.pieces.slice(0, 3).map((p, idx) => (
            <li key={`${p.item}-${idx}`} className="truncate">
              • {p.item} — {p.color}
            </li>
          ))}
          {outfit.pieces.length > 3 && (
            <li className="text-[var(--color-muted)]/70">
              +{outfit.pieces.length - 3} more
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={() => onDelete(look.id)}
          aria-label={`Delete saved look ${outfit.outfitName}`}
          className="hover-shake mt-4 flex items-center justify-center gap-2 rounded-full border border-[var(--color-text)]/15 px-4 py-2 text-xs font-medium text-[var(--color-text)] transition-colors duration-300 hover:border-red-500 hover:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          Remove
        </button>
      </div>
    </motion.article>
  );
}
