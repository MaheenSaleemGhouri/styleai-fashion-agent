import { NextResponse } from "next/server";
import { getOpenAI, OPENAI_MODEL } from "@/lib/openai";
import type {
  Budget,
  Gender,
  Occasion,
  OutfitRequest,
  OutfitResult,
  StylePreference,
} from "@/types";
import {
  BUDGETS,
  GENDERS,
  OCCASIONS,
  STYLES,
} from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

function isOccasion(v: unknown): v is Occasion {
  return typeof v === "string" && (OCCASIONS as string[]).includes(v);
}
function isStyle(v: unknown): v is StylePreference {
  return typeof v === "string" && (STYLES as string[]).includes(v);
}
function isGender(v: unknown): v is Gender {
  return typeof v === "string" && (GENDERS as string[]).includes(v);
}
function isBudget(v: unknown): v is Budget {
  return typeof v === "string" && (BUDGETS as string[]).includes(v);
}

function validateOutfit(data: unknown): data is OutfitResult {
  if (!data || typeof data !== "object") return false;
  const o = data as Record<string, unknown>;
  if (typeof o.outfitName !== "string" || !o.outfitName.trim()) return false;
  if (!Array.isArray(o.pieces) || o.pieces.length < 4) return false;
  for (const piece of o.pieces) {
    if (!piece || typeof piece !== "object") return false;
    const p = piece as Record<string, unknown>;
    if (
      typeof p.item !== "string" ||
      typeof p.color !== "string" ||
      typeof p.brand !== "string" ||
      typeof p.priceRange !== "string"
    ) {
      return false;
    }
  }
  if (!Array.isArray(o.stylingTips) || o.stylingTips.length !== 3) return false;
  if (!o.stylingTips.every((t) => typeof t === "string" && t.trim())) return false;
  if (
    !Array.isArray(o.colorPalette) ||
    o.colorPalette.length < 4 ||
    o.colorPalette.length > 5
  ) {
    return false;
  }
  if (typeof o.occasion !== "string") return false;
  if (typeof o.totalEstimatedCost !== "string") return false;
  return true;
}

function buildPrompt(req: OutfitRequest): string {
  const notes = req.notes?.trim() ? `Notes from user: ${req.notes.trim()}` : "";
  return `Create one complete outfit for these inputs:
- Occasion: ${req.occasion}
- Style preference: ${req.style}
- Gender: ${req.gender}
- Budget band: ${req.budget}
${notes}

Return ONLY a JSON object exactly matching this shape:
{
  "outfitName": string,
  "pieces": [ { "item": string, "color": string, "brand": string, "priceRange": string }, ... at least 4 pieces ],
  "stylingTips": [ string, string, string ],  // exactly 3
  "colorPalette": [ hex-color-string, ... 4 or 5 values, e.g. "#D4AF37" ],
  "occasion": string,
  "totalEstimatedCost": string
}
Ensure the total estimated cost falls within the user's budget band. Suggest real mainstream brands.`;
}

async function generateOutfit(req: OutfitRequest): Promise<OutfitResult> {
  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    temperature: 0.8,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a professional fashion stylist. Respond with a JSON object that exactly matches the schema in the user message. Never include markdown, commentary, or prose outside the JSON.",
      },
      { role: "user", content: buildPrompt(req) },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("empty_response");
  const parsed: unknown = JSON.parse(raw);
  if (!validateOutfit(parsed)) throw new Error("shape_invalid");
  return parsed;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_input", field: "body" },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "invalid_input", field: "body" },
      { status: 400 }
    );
  }
  const b = body as Record<string, unknown>;
  if (!isOccasion(b.occasion))
    return NextResponse.json({ error: "invalid_input", field: "occasion" }, { status: 400 });
  if (!isStyle(b.style))
    return NextResponse.json({ error: "invalid_input", field: "style" }, { status: 400 });
  if (!isGender(b.gender))
    return NextResponse.json({ error: "invalid_input", field: "gender" }, { status: 400 });
  if (!isBudget(b.budget))
    return NextResponse.json({ error: "invalid_input", field: "budget" }, { status: 400 });

  const notesRaw = typeof b.notes === "string" ? b.notes.trim().slice(0, 500) : undefined;

  const outfitRequest: OutfitRequest = {
    occasion: b.occasion,
    style: b.style,
    gender: b.gender,
    budget: b.budget,
    notes: notesRaw,
  };

  try {
    try {
      const outfit = await generateOutfit(outfitRequest);
      return NextResponse.json(outfit);
    } catch (first) {
      const msg = first instanceof Error ? first.message : "";
      if (msg === "shape_invalid" || msg === "empty_response") {
        const outfit = await generateOutfit(outfitRequest);
        return NextResponse.json(outfit);
      }
      throw first;
    }
  } catch (err) {
    const asErr = err as { status?: number; message?: string };
    if (asErr?.status === 429) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    console.error("/api/outfit failed:", asErr?.message ?? err);
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
