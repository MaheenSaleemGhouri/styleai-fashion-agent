import { NextResponse } from "next/server";
import { getOpenAI } from "@/lib/openai";
import type { OutfitResult } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function buildImagePrompt(outfit: OutfitResult): string {
  const pieces = outfit.pieces
    .map((p) => `${p.color} ${p.item}`)
    .join(", ");
  return `Editorial fashion flat-lay photograph of a complete ${outfit.occasion.toLowerCase()} outfit named "${outfit.outfitName}". Pieces: ${pieces}. Clean neutral background, soft natural lighting, magazine-quality styling, overhead shot, crisp focus, no text, no watermarks, no logos.`;
}

function isOutfit(v: unknown): v is OutfitResult {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.outfitName === "string" &&
    Array.isArray(o.pieces) &&
    typeof o.occasion === "string"
  );
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_input", reason: "body must be JSON" },
      { status: 400 }
    );
  }

  const outfit = (body as { outfit?: unknown })?.outfit;
  if (!isOutfit(outfit)) {
    return NextResponse.json(
      { error: "invalid_input", reason: "outfit shape invalid" },
      { status: 400 }
    );
  }

  try {
    const openai = getOpenAI();
    const res = await openai.images.generate({
      model: "dall-e-3",
      prompt: buildImagePrompt(outfit),
      size: "1024x1024",
      quality: "standard",
      n: 1,
    });
    const url = res.data?.[0]?.url;
    if (!url) {
      return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
    }
    return NextResponse.json({ url });
  } catch (err) {
    const asErr = err as { status?: number; message?: string };
    if (asErr?.status === 429) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    if (asErr?.status === 400) {
      return NextResponse.json({ error: "content_policy" }, { status: 400 });
    }
    console.error("/api/outfit-image failed:", asErr?.message ?? err);
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
