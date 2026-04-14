import { NextResponse } from "next/server";
import { getOpenAI, OPENAI_MODEL } from "@/lib/openai";
import type { ChatWireMessage } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 120;

const SYSTEM_PROMPT =
  "You are StyleAI, a friendly, concise personal fashion stylist. Answer user questions about outfits, styling, fit, and color theory. Keep replies to 2–4 short paragraphs unless the user asks for more detail. Never mention that you are an AI.";

function validateMessages(value: unknown): value is ChatWireMessage[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  for (const m of value) {
    if (!m || typeof m !== "object") return false;
    const msg = m as Record<string, unknown>;
    if (msg.role !== "user" && msg.role !== "assistant") return false;
    if (typeof msg.content !== "string") return false;
    if (msg.content.length === 0 || msg.content.length > 4000) return false;
  }
  return value[value.length - 1].role === "user";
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

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "invalid_input", reason: "body must be an object" },
      { status: 400 }
    );
  }
  const messages = (body as { messages?: unknown }).messages;
  if (!validateMessages(messages)) {
    return NextResponse.json(
      { error: "invalid_input", reason: "messages shape invalid" },
      { status: 400 }
    );
  }

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: 0.7,
      stream: true,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta?.content;
            if (delta) controller.enqueue(encoder.encode(delta));
          }
          controller.close();
        } catch (err) {
          console.error("/api/chat stream error:", err);
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    const asErr = err as { status?: number; message?: string };
    if (asErr?.status === 429) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    console.error("/api/chat failed:", asErr?.message ?? err);
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
