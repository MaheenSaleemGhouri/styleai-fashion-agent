"use client";

import { FormEvent, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useRef } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {
  BUDGETS,
  GENDERS,
  OCCASIONS,
  STYLES,
  type Budget,
  type Gender,
  type Occasion,
  type OutfitResult,
  type StylePreference,
} from "@/types";

interface OutfitFormProps {
  onResult: (outfit: OutfitResult) => void;
  onError: (message: string) => void;
  onLoadingChange?: (loading: boolean) => void;
}

const formFieldVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export function OutfitForm({ onResult, onError, onLoadingChange }: OutfitFormProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLFormElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20%", amount: 0.2 });
  const [occasion, setOccasion] = useState<Occasion>("Casual");
  const [style, setStyle] = useState<StylePreference>("Minimalist");
  const [gender, setGender] = useState<Gender>("Women");
  const [budget, setBudget] = useState<Budget>("$50-$150");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    onLoadingChange?.(true);
    try {
      const res = await fetch("/api/outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion, style, gender, budget, notes }),
      });
      if (!res.ok) {
        const data: unknown = await res.json().catch(() => ({}));
        const msg =
          (data as { error?: string })?.error === "rate_limited"
            ? "AI is busy — please try again in a moment."
            : "Could not generate an outfit. Please try again.";
        onError(msg);
        return;
      }
      const outfit: OutfitResult = await res.json();
      onResult(outfit);
    } catch {
      onError("Network error — check your connection and try again.");
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  }

  return (
    <motion.form
      ref={ref}
      onSubmit={handleSubmit}
      initial={reduced ? false : { opacity: 0, x: -30 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: reduced ? 0 : 0.6 }}
      className="w-full rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] p-6 shadow-sm md:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <motion.div variants={formFieldVariants} initial="hidden" animate={isInView ? "visible" : "hidden"} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.08 }}>
          <Field label="Occasion">
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as Occasion)}
              className={selectClass}
            >
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
        </motion.div>

        <motion.div variants={formFieldVariants} initial="hidden" animate={isInView ? "visible" : "hidden"} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.16 }}>
          <Field label="Style">
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as StylePreference)}
              className={selectClass}
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </motion.div>

        <motion.div variants={formFieldVariants} initial="hidden" animate={isInView ? "visible" : "hidden"} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.24 }}>
          <Field label="Gender">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className={selectClass}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </Field>
        </motion.div>

        <motion.div variants={formFieldVariants} initial="hidden" animate={isInView ? "visible" : "hidden"} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.32 }}>
          <Field label="Budget">
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value as Budget)}
              className={selectClass}
            >
              {BUDGETS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
        </motion.div>
      </div>

      <motion.div
        variants={formFieldVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.4 }}
        className="mt-5"
      >
        <Field label="Additional notes (optional)">
          <textarea
            value={notes}
            maxLength={500}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific colors, items you own, preferences..."
            rows={3}
            className={`${selectClass} resize-none`}
          />
        </Field>
      </motion.div>

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={reduced ? undefined : { scale: 1.02 }}
        className="btn-gold-glow mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-3 text-sm font-medium text-[#0a0a0a] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? (
          <>
            <LoadingSpinner size="sm" />
            <span>AI is styling your look...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" aria-hidden />
            <span>Generate Look</span>
          </>
        )}
      </motion.button>
    </motion.form>
  );
}

const selectClass =
  "w-full rounded-2xl border border-[var(--color-text)]/15 bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-text)] outline-none transition-colors duration-200 focus:border-brand-gold";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
        {label}
      </span>
      {children}
    </label>
  );
}
