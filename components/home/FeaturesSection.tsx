"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { RecommendationCard } from "@/types";

export function FeaturesSection() {
  const reduced = useReducedMotion();
  const [cards, setCards] = useState<RecommendationCard[] | null>(null);
  const [error, setError] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const headingInView = useInView(sectionRef, { once: true, margin: "-10%", amount: 0.2 });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        if (!res.ok) throw new Error("bad_status");
        const data: unknown = await res.json();
        const list =
          data && typeof data === "object"
            ? (data as { cards?: RecommendationCard[] }).cards
            : undefined;
        if (!cancelled) {
          if (Array.isArray(list) && list.length > 0) setCards(list);
          else setError(true);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="recommendations"
      ref={sectionRef}
      className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8"
    >
      <div className="mb-10 text-center">
        <motion.p
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={headingInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className="font-accent text-xs uppercase tracking-[0.3em] text-brand-gold"
        >
          AI-POWERED STYLING
        </motion.p>
        <motion.h2
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={headingInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 }}
          className="mt-3 font-display text-4xl text-[var(--color-text)] md:text-5xl"
        >
          Trending Looks This Week
        </motion.h2>
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={headingInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.2 }}
          className="mx-auto mt-3 max-w-xl text-sm text-[var(--color-muted)]"
        >
          A rotating set of editor-picked outfits, refreshed on every visit.
        </motion.p>
      </div>

      {cards === null && !error && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="md" />
        </div>
      )}

      {cards && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, idx) => (
            <motion.article
              key={card.id}
              initial={reduced ? false : { opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : idx * 0.12 }}
              whileHover={reduced ? undefined : { scale: 1.04 }}
              className="group relative overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] transition-transform duration-300"
            >
              <div
                className={`relative h-48 w-full bg-gradient-to-br ${card.gradient}`}
                aria-hidden
              >
                <div className="absolute inset-0 bg-black/10 transition-opacity duration-300 group-hover:bg-black/0" />
                <Sparkles className="absolute right-4 top-4 h-5 w-5 text-white/80" />
              </div>
              <div className="p-5">
                <p className="font-accent text-xs uppercase tracking-wider text-brand-gold">
                  {card.occasion}
                </p>
                <h3 className="mt-2 font-display text-xl text-[var(--color-text)]">
                  {card.outfitName}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {card.styleTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--color-text)]/15 px-3 py-1 text-xs text-[var(--color-muted)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: false }}
                  className="absolute inset-x-0 bottom-0 translate-y-full p-5 transition-transform duration-300 group-hover:translate-y-0"
                >
                  <button
                    type="button"
                    className="w-full rounded-full bg-brand-gold px-4 py-2 text-sm font-medium text-[#0a0a0a] transition-colors duration-200 hover:bg-brand-goldSoft"
                  >
                    Try This Look
                  </button>
                </motion.div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
