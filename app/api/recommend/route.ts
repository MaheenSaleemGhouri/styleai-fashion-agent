import { NextResponse } from "next/server";
import { getOpenAI, OPENAI_MODEL } from "@/lib/openai";
import type { RecommendationCard } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const FALLBACK_CARDS: RecommendationCard[] = [
  {
    id: "rec-1",
    outfitName: "Parisian Weekend",
    occasion: "Casual",
    styleTags: ["Minimalist", "Neutral"],
    gradient: "from-stone-400 to-zinc-700",
  },
  {
    id: "rec-2",
    outfitName: "Neon Rooftop",
    occasion: "Party",
    styleTags: ["Trendy", "Bold"],
    gradient: "from-fuchsia-500 to-indigo-600",
  },
  {
    id: "rec-3",
    outfitName: "Boardroom Power",
    occasion: "Work",
    styleTags: ["Classic", "Tailored"],
    gradient: "from-slate-700 to-slate-900",
  },
  {
    id: "rec-4",
    outfitName: "Golden Hour Date",
    occasion: "Date Night",
    styleTags: ["Romantic", "Warm"],
    gradient: "from-amber-500 to-rose-500",
  },
  {
    id: "rec-5",
    outfitName: "Coastal Breeze",
    occasion: "Casual",
    styleTags: ["Bohemian", "Airy"],
    gradient: "from-sky-300 to-teal-500",
  },
  {
    id: "rec-6",
    outfitName: "Studio Sweat",
    occasion: "Sports",
    styleTags: ["Athleisure", "Performance"],
    gradient: "from-lime-400 to-emerald-700",
  },
];

function isCard(v: unknown): v is Omit<RecommendationCard, "id"> {
  if (!v || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  if (typeof c.outfitName !== "string" || !c.outfitName.trim()) return false;
  if (typeof c.occasion !== "string" || !c.occasion.trim()) return false;
  if (typeof c.gradient !== "string" || !c.gradient.trim()) return false;
  if (!Array.isArray(c.styleTags)) return false;
  if (c.styleTags.length < 2 || c.styleTags.length > 4) return false;
  if (!c.styleTags.every((t) => typeof t === "string" && t.trim())) return false;
  return true;
}

function validateCards(value: unknown): value is Array<Omit<RecommendationCard, "id">> {
  if (!Array.isArray(value) || value.length !== 6) return false;
  if (!value.every(isCard)) return false;
  const gradients = new Set(value.map((c) => (c as { gradient: string }).gradient));
  return gradients.size === 6;
}

async function generateCards(): Promise<RecommendationCard[]> {
  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    temperature: 0.9,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You generate 6 diverse outfit recommendation cards as JSON. Each card must have outfitName, occasion, styleTags (2–4 tags), and gradient (a Tailwind CSS gradient class pair like 'from-amber-500 to-rose-500'). Gradients must not repeat.",
      },
      {
        role: "user",
        content:
          'Produce 6 cards covering a range of occasions (casual, work, evening, weekend, date, active) and styles. Return { "cards": [...] }.',
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("empty_response");
  const parsed: unknown = JSON.parse(raw);
  const cards =
    parsed && typeof parsed === "object"
      ? (parsed as { cards?: unknown }).cards
      : undefined;
  if (!validateCards(cards)) throw new Error("shape_invalid");

  return cards.map((c, idx) => ({
    id: `rec-${idx + 1}`,
    outfitName: c.outfitName,
    occasion: c.occasion,
    styleTags: c.styleTags,
    gradient: c.gradient,
  }));
}

export async function POST() {
  try {
    const cards = await generateCards();
    return NextResponse.json({ cards });
  } catch (err) {
    const asErr = err as { status?: number; message?: string };
    if (asErr?.status === 429) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    console.warn(
      "/api/recommend falling back to static cards:",
      asErr?.message ?? err
    );
    return NextResponse.json({ cards: FALLBACK_CARDS });
  }
}
