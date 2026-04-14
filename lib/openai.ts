import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (client) return client;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "placeholder") {
    throw new Error(
      "OPENAI_API_KEY is missing or set to 'placeholder'. Set a real key in .env.local."
    );
  }
  client = new OpenAI({ apiKey });
  return client;
}

export const OPENAI_MODEL = "gpt-4o";
