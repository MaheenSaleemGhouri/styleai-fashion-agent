"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function Footer() {
  const reduced = useReducedMotion();
  const year = new Date().getFullYear();
  return (
    <motion.footer
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: reduced ? 0 : 0.5 }}
      className="border-t border-[var(--color-text)]/10 bg-[var(--color-surface)]"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 md:flex-row md:px-8">
        <div className="flex items-center gap-2 text-[var(--color-text)]">
          <Sparkles className="h-4 w-4 text-brand-gold" aria-hidden />
          <span className="font-display text-lg">StyleAI</span>
        </div>
        <p className="text-xs text-[var(--color-muted)]">
          © {year} StyleAI — AI-styled looks, zero closet stress.
        </p>
        <p className="text-xs text-[var(--color-muted)]">
          Built with Next.js · OpenAI · Tailwind
        </p>
      </div>
    </motion.footer>
  );
}
