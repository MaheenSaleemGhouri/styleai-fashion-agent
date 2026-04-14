"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, User } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "@/types";

interface ChatMessageProps {
  message: ChatMessageType;
  streaming?: boolean;
}

export function ChatMessage({ message, streaming }: ChatMessageProps) {
  const reduced = useReducedMotion();
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={
        reduced
          ? false
          : { opacity: 0, x: isUser ? 24 : -24 }
      }
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      aria-label={isUser ? "Your message" : "Stylist message"}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-[var(--color-text)]/10 text-[var(--color-text)]"
            : "bg-brand-gold/20 text-brand-gold"
        }`}
        aria-hidden
      >
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-brand-gold text-[#0a0a0a]"
            : "bg-[var(--color-bg)] text-[var(--color-text)]"
        }`}
      >
        {streaming && message.content.length === 0 ? (
          <span
            aria-label="Stylist is typing"
            className="inline-flex items-center gap-1 py-1"
          >
            <span
              className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-current"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-current"
              style={{ animationDelay: "150ms" }}
            />
            <span
              className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-current"
              style={{ animationDelay: "300ms" }}
            />
          </span>
        ) : (
          <p className="whitespace-pre-wrap">
            {message.content}
            {streaming && (
              <span
                className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-current align-middle"
                aria-hidden
              />
            )}
          </p>
        )}
      </div>
    </motion.div>
  );
}
