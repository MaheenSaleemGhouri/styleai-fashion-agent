"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Camera, ImageIcon, Sparkles } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { getInspirationImage, getPieceImage } from "@/lib/outfit-images";
import type { OutfitResult } from "@/types";

type Tab = "ai" | "inspiration" | "pieces";

interface OutfitVisualsProps {
  outfit: OutfitResult;
}

export function OutfitVisuals({ outfit }: OutfitVisualsProps) {
  const [tab, setTab] = useState<Tab>("ai");
  const [aiUrl, setAiUrl] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setAiUrl(null);
    setAiError(null);
    setAiLoading(false);
    setTab("ai");
  }, [outfit.outfitName]);

  async function generateAiImage() {
    if (aiLoading || aiUrl) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/outfit-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outfit }),
      });
      if (!res.ok) {
        const data: unknown = await res.json().catch(() => ({}));
        const err = (data as { error?: string })?.error;
        if (err === "rate_limited") {
          setAiError("Image service is busy — try again in a moment.");
        } else if (err === "content_policy") {
          setAiError("Couldn't render this outfit. Try generating another.");
        } else {
          setAiError("Could not generate AI image. Please try again.");
        }
        return;
      }
      const data: unknown = await res.json();
      const url = (data as { url?: string })?.url;
      if (url) setAiUrl(url);
      else setAiError("No image returned.");
    } catch {
      setAiError("Network error — check your connection.");
    } finally {
      setAiLoading(false);
    }
  }

  const inspirationUrl = getInspirationImage(outfit.occasion, outfit.outfitName);

  return (
    <section className="mb-6">
      <div
        role="tablist"
        aria-label="Outfit visuals"
        className="mb-4 flex gap-1 rounded-full border border-[var(--color-text)]/10 bg-[var(--color-bg)] p-1"
      >
        <TabButton
          active={tab === "ai"}
          onClick={() => setTab("ai")}
          icon={<Sparkles className="h-3.5 w-3.5" aria-hidden />}
          label="AI Render"
        />
        <TabButton
          active={tab === "inspiration"}
          onClick={() => setTab("inspiration")}
          icon={<Camera className="h-3.5 w-3.5" aria-hidden />}
          label="Inspiration"
        />
        <TabButton
          active={tab === "pieces"}
          onClick={() => setTab("pieces")}
          icon={<ImageIcon className="h-3.5 w-3.5" aria-hidden />}
          label="Gallery"
        />
      </div>

      {tab === "ai" && (
        <div
          role="tabpanel"
          className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-bg)]"
        >
          {!aiUrl && !aiLoading && !aiError && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <Sparkles className="h-8 w-8 text-brand-gold" aria-hidden />
              <p className="text-sm text-[var(--color-muted)]">
                Generate an AI render of this exact outfit.
              </p>
              <button
                type="button"
                onClick={generateAiImage}
                className="rounded-full bg-brand-gold px-5 py-2.5 text-sm font-medium text-[#0a0a0a] transition-colors duration-300 hover:bg-brand-goldSoft"
              >
                Generate AI image
              </button>
              <p className="text-xs text-[var(--color-muted)]/70">
                Uses DALL·E 3 · ~10s
              </p>
            </div>
          )}

          {aiLoading && (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <LoadingSpinner size="lg" />
              <p className="text-sm text-[var(--color-muted)]">
                Rendering your look...
              </p>
            </div>
          )}

          {aiError && !aiLoading && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-sm text-red-400">{aiError}</p>
              <button
                type="button"
                onClick={generateAiImage}
                className="rounded-full border border-[var(--color-text)]/20 px-4 py-2 text-xs font-medium text-[var(--color-text)] transition-colors duration-300 hover:border-brand-gold"
              >
                Try again
              </button>
            </div>
          )}

          {aiUrl && (
            <Image
              src={aiUrl}
              alt={`AI render of ${outfit.outfitName}`}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          )}
        </div>
      )}

      {tab === "inspiration" && (
        <div
          role="tabpanel"
          className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-bg)]"
        >
          <Image
            src={inspirationUrl}
            alt={`${outfit.occasion} outfit inspiration`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <p className="text-xs uppercase tracking-wider text-white/80">
              Inspiration · {outfit.occasion}
            </p>
            <p className="text-sm text-white">Similar vibe from Unsplash</p>
          </div>
        </div>
      )}

      {tab === "pieces" && (
        <div
          role="tabpanel"
          className="grid grid-cols-2 gap-3 sm:grid-cols-2"
        >
          {outfit.pieces.map((piece, idx) => (
            <figure
              key={`${piece.item}-${idx}`}
              className="overflow-hidden rounded-2xl border border-[var(--color-text)]/10 bg-[var(--color-bg)]"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={getPieceImage(piece)}
                  alt={`${piece.color} ${piece.item}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
              <figcaption className="p-3">
                <p className="truncate text-xs font-medium text-[var(--color-text)]">
                  {piece.item}
                </p>
                <p className="truncate text-[11px] text-[var(--color-muted)]">
                  {piece.color} · {piece.brand}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function TabButton({ active, onClick, icon, label }: TabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors duration-200 ${
        active
          ? "bg-brand-gold text-[#0a0a0a]"
          : "text-[var(--color-muted)] hover:text-[var(--color-text)]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
