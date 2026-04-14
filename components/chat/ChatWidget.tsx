"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { ChatInput } from "./ChatInput";
import { ChatMessage } from "./ChatMessage";
import type { ChatMessage as ChatMessageType, ChatWireMessage } from "@/types";

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const GREETING: ChatMessageType = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi — I'm your personal stylist. Ask me about outfits, fit, colors, or what to wear for any occasion.",
  timestamp: new Date(),
};

export function ChatWidget() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageType[]>([GREETING]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  async function sendMessage(text: string) {
    if (streamingId) return;

    const userMsg: ChatMessageType = {
      id: makeId(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    const assistantId = makeId();
    const assistantPlaceholder: ChatMessageType = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    const nextMessages = [...messages, userMsg, assistantPlaceholder];
    setMessages(nextMessages);
    setStreamingId(assistantId);

    const wire: ChatWireMessage[] = nextMessages
      .filter((m) => m.id !== "greeting" && m.id !== assistantId)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: wire }),
      });

      if (!res.ok || !res.body) {
        const fallback =
          res.status === 429
            ? "I'm a bit busy right now — try again in a moment."
            : "Sorry, I couldn't reach the stylist. Please try again.";
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: fallback } : m))
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
        );
      }
      if (!accumulated) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: "The response ended early. Please try again." }
              : m
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: "Network error — check your connection and try again." }
            : m
        )
      );
    } finally {
      setStreamingId(null);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close stylist chat" : "Open stylist chat"}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-gold text-[#0a0a0a] shadow-lg ${
          open || reduced ? "" : "chat-float-pulse"
        }`}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 22 }
            }
            style={{ transformOrigin: "bottom right" }}
            role="dialog"
            aria-label="Stylist chat"
            className="fixed bottom-24 right-5 z-40 flex h-[70vh] max-h-[600px] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-surface)] shadow-2xl"
          >
            <header className="flex items-center gap-2 border-b border-[var(--color-text)]/10 px-4 py-3">
              <Sparkles className="h-4 w-4 text-brand-gold" aria-hidden />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  StyleAI Stylist
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Ask about outfits, colors, fit
                </p>
              </div>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
              aria-live="polite"
            >
              {messages.map((m) => (
                <ChatMessage
                  key={m.id}
                  message={m}
                  streaming={m.id === streamingId && m.content.length === 0}
                />
              ))}
            </div>

            <ChatInput onSend={sendMessage} disabled={!!streamingId} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
