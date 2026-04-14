# Contract: `POST /api/outfit`

**Feature**: 001-styleai-frontend
**Handler**: `app/api/outfit/route.ts`
**Runtime**: Node.js (Vercel Fluid Compute)

## Purpose

Generate one complete outfit from the user's form inputs.

## Request

`Content-Type: application/json`

```ts
interface OutfitRequest {
  occasion: 'Casual' | 'Formal' | 'Party' | 'Work' | 'Date Night' | 'Wedding' | 'Sports'
  style:    'Minimalist' | 'Streetwear' | 'Bohemian' | 'Classic' | 'Trendy' | 'Vintage'
  gender:   'Women' | 'Men' | 'Unisex'
  budget:   'Under $50' | '$50-$150' | '$150-$300' | '$300+'
  notes?:   string   // optional free text, capped at 500 chars server-side
}
```

### Validation

- All four enum fields required; 400 with `{ error: 'invalid_input', field }` on miss.
- `notes` trimmed; length > 500 → truncated with a log warning.

## Response — success (200)

`Content-Type: application/json`

Body matches `OutfitResult` from `data-model.md`:

```json
{
  "outfitName": "Golden Hour Romance",
  "pieces": [
    { "item": "Silk midi slip dress", "color": "Champagne", "brand": "Reformation", "priceRange": "$180–$220" },
    { "item": "Leather ankle-strap heels", "color": "Nude", "brand": "Sam Edelman", "priceRange": "$90–$120" },
    { "item": "Gold hoop earrings", "color": "Gold", "brand": "Mejuri", "priceRange": "$40–$60" },
    { "item": "Structured mini shoulder bag", "color": "Black", "brand": "Polene", "priceRange": "$250–$300" }
  ],
  "stylingTips": [
    "Keep makeup soft and glossy to match the champagne palette.",
    "Layer a delicate gold chain for additional warmth at the neckline.",
    "Choose a light perfume with vanilla or amber notes to echo the color story."
  ],
  "colorPalette": ["#E8D5B5", "#1A1A1A", "#D4AF37", "#F5E6D3", "#C9A961"],
  "occasion": "Date Night",
  "totalEstimatedCost": "$560–$700"
}
```

### Shape validation (server-side, before return)

- `pieces.length >= 4`
- `stylingTips.length === 3`
- `colorPalette.length` in `[4, 5]`
- All strings non-empty

On validation failure the handler retries the OpenAI call once; on second failure returns 502.

## Response — error

| Status | Body | When |
|--------|------|------|
| 400 | `{ "error": "invalid_input", "field": "<name>" }` | Missing/invalid enum field |
| 429 | `{ "error": "rate_limited" }` | OpenAI rate limit hit |
| 502 | `{ "error": "upstream_failed" }` | OpenAI error or shape validation failed twice |
| 500 | `{ "error": "internal" }` | Unexpected server error |

## OpenAI call

- Model: `gpt-4o`
- `response_format: { type: "json_object" }`
- `temperature: 0.8` (room for variety across "Generate Another" clicks)
- System prompt: "You are a professional fashion stylist. Respond with a JSON object matching
  the schema described in the user message. Suggest real-world mainstream brands. Ensure the
  total estimated cost falls within the user's budget band."
- User prompt: structured description of the form inputs + schema instruction.

## Timeouts

- OpenAI call timeout: 20 s.
- Function timeout: 30 s (well under Vercel Fluid Compute's 300 s default).
