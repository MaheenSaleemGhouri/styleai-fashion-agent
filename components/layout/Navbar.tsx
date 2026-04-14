"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, Sparkles, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "#generator", label: "Generate" },
  { href: "#recommendations", label: "Trending" },
  { href: "#wardrobe", label: "Wardrobe" },
  { href: "#how", label: "How it works" },
];

export function Navbar() {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function close() {
    setOpen(false);
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--color-text)]/10 bg-[var(--color-bg)]/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <motion.a
          href="#top"
          initial={reduced ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className="flex items-center gap-2 text-[var(--color-text)]"
          aria-label="StyleAI home"
        >
          <Sparkles className="h-5 w-5 text-brand-gold" aria-hidden />
          <span className="font-display text-xl tracking-wide">StyleAI</span>
        </motion.a>

        <motion.ul
          className="hidden items-center gap-8 md:flex"
          initial={reduced ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.5, staggerChildren: 0.08 }}
        >
          {LINKS.map((link) => (
            <motion.li
              key={link.href}
              initial={reduced ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.4 }}
            >
              <a
                href={link.href}
                className="nav-link text-sm text-[var(--color-muted)] transition-colors duration-200 hover:text-brand-gold"
              >
                {link.label}
              </a>
            </motion.li>
          ))}
        </motion.ul>

        <motion.div
          initial={reduced ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className="flex items-center gap-2"
        >
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-text)]/15 text-[var(--color-text)] transition-colors duration-200 hover:border-brand-gold md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </motion.div>
      </nav>

      {open && (
        <div className="border-t border-[var(--color-text)]/10 bg-[var(--color-bg)] md:hidden">
          <ul className="mx-auto w-full max-w-6xl space-y-1 px-5 py-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={close}
                  className="block rounded-2xl px-3 py-2.5 text-sm text-[var(--color-text)] transition-colors duration-200 hover:bg-[var(--color-surface)] hover:text-brand-gold"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
