# Contract: `POST /api/recommend`

**Feature**: 001-styleai-frontend
**Handler**: `app/api/recommend/route.ts`
**Runtime**: Node.js (Vercel Fluid Compute)

## Purpose

Return 6 diverse curated outfit recommendation cards for the homepage "Curated For You"
section.

## Request

`Content-Type: application/json`

Empty body is accepted (`{}`). The handler may optionally accept a future `preferences`
object; the v1 handler ignores any body.

```ts
interface RecommendRequest {}
```

## Response — success (200)

`Content-Type: application/json`

```json
{
  "cards": [
    {
      "id": "rec-1",
      "outfitName": "Parisian Weekend",
      "occasion": "Casual",
      "styleTags": ["Minimalist", "Neutral"],
      "gradient": "from-stone-400 to-zinc-700"
    },
    {
      "id": "rec-2",
      "outfitName": "Neon Rooftop",
      "occasion": "Party",
      "styleTags": ["Trendy", "Bold"],
      "gradient": "from-fuchsia-500 to-indigo-600"
    }
  ]
}
```

### Shape validation (server-side, before return)

- `cards.length === 6`
- Each card's `gradient` is unique within the response.
- Each card has `outfitName`, `occasion`, `styleTags.length in [2,4]`, `gradient`.

If validation fails the handler falls back to a static, pre-curated array of 6 cards
(matches spec Story 3 acceptance 3 — "graceful fallback of static example cards").

## Response — error

| Status | Body | When |
|--------|------|------|
| 429 | `{ "error": "rate_limited" }` | OpenAI rate limit |
| 502 | `{ "error": "upstream_failed" }` | OpenAI error + fallback also failed |
| 500 | `{ "error": "internal" }` | Unexpected |

Note: in practice 502 is very unlikely because the static fallback lives in-process and
cannot fail.

## OpenAI call

- Model: `gpt-4o`
- `response_format: { type: "json_object" }`
- `temperature: 0.9` (maximize diversity across the 6 cards)
- System prompt: "You generate 6 diverse outfit recommendation cards as JSON. Each card must
  have outfitName, occasion, styleTags (2–4 tags), and gradient (a Tailwind CSS gradient
  class pair like 'from-amber-500 to-rose-500'). Gradients must not repeat."
- User prompt: "Produce 6 cards covering a range of occasions (casual, work, evening,
  weekend, date, active) and styles. Return `{ \"cards\": [...] }`."

## Timeouts

- OpenAI call timeout: 20 s.
- Function timeout: 30 s.
