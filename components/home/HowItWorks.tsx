"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { MessageCircle, Sparkles, Wand2 } from "lucide-react";

const STEPS = [
  {
    icon: Wand2,
    title: "Describe the moment",
    body: "Pick occasion, style, gender, and budget. Optional notes for favorite colors or pieces you already own.",
  },
  {
    icon: Sparkles,
    title: "AI styles your look",
    body: "GPT-4o returns a head-to-toe outfit with real brands, sizing tips, and a curated color palette.",
  },
  {
    icon: MessageCircle,
    title: "Chat, save, repeat",
    body: "Ask the stylist for tweaks, save looks to your wardrobe, or browse trending recommendations.",
  },
];

function CountUpNumber({ target, inView }: { target: number; inView: boolean }) {
  const [count, setCount] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || reduced) {
      setCount(target);
      return;
    }
    let current = 0;
    const step = Math.ceil(target / 20);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(current);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [inView, target, reduced]);

  return <span>{count}</span>;
}

export function HowItWorks() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headingInView = useInView(sectionRef, { once: true, margin: "-10%", amount: 0.2 });

  return (
    <section
      id="how"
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
          How it works
        </motion.p>
        <motion.h2
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={headingInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 }}
          className="mt-3 font-display text-4xl text-[var(--color-text)] md:text-5xl"
        >
          Three steps to a better wardrobe
        </motion.h2>
      </div>

      <div className="relative grid gap-5 md:grid-cols-3">
        {/* Connection line */}
        <motion.div
          initial={reduced ? false : { width: 0 }}
          animate={headingInView ? { width: "100%" } : {}}
          transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.3 }}
          className="absolute left-[16.66%] right-[16.66%] top-1/2 hidden h-0.5 -translate-y-1/2 bg-gradient-to-r from-brand-gold/0 via-brand-gold/30 to-brand-gold/0 md:block"
          style={{ originX: 0 }}
        />

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.title}
              initial={reduced ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced ? 0 : idx * 0.15,
              }}
              className="relative z-10 rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <p className="font-accent text-xs uppercase tracking-wider text-[var(--color-muted)]">
                Step <CountUpNumber target={idx + 1} inView={headingInView} />
              </p>
              <h3 className="mt-1 font-display text-xl text-[var(--color-text)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                {step.body}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
