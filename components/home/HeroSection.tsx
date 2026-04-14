"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

const WORDS_LINE1 = ["Your", "personal", "stylist,"];
const WORDS_LINE2 = ["crafted", "by", "AI."];

function WordReveal({ word, index }: { word: string; index: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      initial={reduced ? false : { y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        duration: reduced ? 0 : 0.7,
        delay: reduced ? 0 : index * 0.1,
        ease: "easeOut",
      }}
      className="inline-block"
    >
      {word}
    </motion.span>
  );
}

function FloatingCard({
  delay,
  duration,
  yRange,
  rotationRange,
  className,
}: {
  delay: number;
  duration: number;
  yRange: [number, number];
  rotationRange: [number, number];
  className: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={
        reduced
          ? {}
          : {
              y: yRange,
              rotate: rotationRange,
            }
      }
      transition={{
        duration,
        repeat: Infinity,
        repeatType: "reverse",
        delay,
        ease: "easeInOut",
      }}
    />
  );
}

export function HeroSection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="top"
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-32 text-center md:px-8 md:pt-40"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-20 -z-10 mx-auto h-[480px] w-[min(760px,90%)] rounded-full bg-brand-gold/10 blur-[120px]"
        aria-hidden
      />

      {/* Floating background cards */}
      <FloatingCard
        delay={0}
        duration={5}
        yRange={[-15, 15]}
        rotationRange={[-3, 3]}
        className="pointer-events-none absolute left-[10%] top-[20%] -z-5 h-24 w-16 rounded-xl border border-brand-gold/20 bg-brand-gold/5"
      />
      <FloatingCard
        delay={1}
        duration={6}
        yRange={[15, -15]}
        rotationRange={[3, -3]}
        className="pointer-events-none absolute right-[15%] top-[30%] -z-5 h-20 w-14 rounded-xl border border-brand-gold/15 bg-brand-gold/5"
      />
      <FloatingCard
        delay={2}
        duration={4}
        yRange={[-12, 12]}
        rotationRange={[-2, 2]}
        className="pointer-events-none absolute bottom-[25%] left-[20%] -z-5 h-28 w-20 rounded-xl border border-brand-gold/10 bg-brand-gold/5"
      />
      <FloatingCard
        delay={0.5}
        duration={5.5}
        yRange={[10, -10]}
        rotationRange={[2, -2]}
        className="pointer-events-none absolute right-[25%] bottom-[20%] -z-5 h-16 w-12 rounded-xl border border-brand-gold/20 bg-brand-gold/5"
      />

      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.5 }}
        className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 text-xs font-accent uppercase tracking-[0.25em] text-brand-gold"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        AI STYLIST
      </motion.div>

      <h1 className="mt-6 max-w-4xl font-display text-5xl leading-tight text-[var(--color-text)] md:text-7xl">
        <span className="inline-block">
          {WORDS_LINE1.map((word, i) => (
            <WordReveal key={`line1-${i}`} word={word} index={i} />
          ))}
        </span>
        <span className="block text-brand-gold">
          {WORDS_LINE2.map((word, i) => (
            <WordReveal key={`line2-${i}`} word={word} index={WORDS_LINE1.length + i} />
          ))}
        </span>
      </h1>

      <motion.p
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.6 }}
        className="mt-6 max-w-xl text-base text-[var(--color-muted)] md:text-lg"
      >
        Generate complete looks, chat with a stylist, and save your favorites —
        tailored to occasion, vibe, and budget.
      </motion.p>

      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.9 }}
        className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
      >
        <a
          href="#generator"
          className="group flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 text-sm font-medium text-[#0a0a0a] transition-colors duration-300 hover:bg-brand-goldSoft"
        >
          Generate my outfit
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
        <a
          href="#recommendations"
          className="rounded-full border border-[var(--color-text)]/20 px-6 py-3 text-sm font-medium text-[var(--color-text)] transition-colors duration-300 hover:border-brand-gold"
        >
          Browse trending looks
        </a>
      </motion.div>
    </section>
  );
}
