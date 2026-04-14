# Phase 1 Data Model: StyleAI Frontend

**Feature**: 001-styleai-frontend
**Date**: 2026-04-14

All entities are TypeScript interfaces in `types/index.ts`. No database — `SavedLook[]` is
persisted to `localStorage` under key `styleai_wardrobe`; everything else is in-memory
per-request or per-session.

---

## Entity 1 — `OutfitPiece`

```ts
interface OutfitPiece {
  item: string         // e.g. "Tailored blazer"
  color: string        // human-readable color name (e.g. "Ivory")
  brand: string        // suggested brand, e.g. "Everlane"
  priceRange: string   // e.g. "$80–$120"
}
```

**Validation**:
- All four fields non-empty strings.
- `priceRange` must be a plausible currency range string (not strictly parsed, but the AI
  prompt enforces the format).

**Relationships**: Always embedded inside an `OutfitResult.pieces` array; never exists standalone.

---

## Entity 2 — `OutfitResult`

```ts
interface OutfitResult {
  outfitName: string
  pieces: OutfitPiece[]
  stylingTips: string[]          // exactly 3 entries (FR-003)
  colorPalette: string[]         // 4–5 CSS color tokens or hex strings
  occasion: string               // one of the Occasion enum values
  totalEstimatedCost: string     // summed range, e.g. "$210–$340"
}
```

**Validation**:
- `outfitName` non-empty.
- `pieces.length >= 4` (FR-003 acceptance — "at least four distinct pieces").
- `stylingTips.length === 3`.
- `colorPalette.length` in `[4, 5]`.
- `occasion` ∈ `{ "Casual", "Formal", "Party", "Work", "Date Night", "Wedding", "Sports" }`.
- `totalEstimatedCost` falls within the budget band submitted by the user (soft check;
  warn but do not reject).

**Source**: Returned by `POST /api/outfit`. Rendered by `OutfitResult.tsx`.

---

## Entity 3 — `SavedLook`

```ts
interface SavedLook {
  id: string            // crypto.randomUUID()
  outfit: OutfitResult  // embedded
  savedAt: string       // ISO-8601 timestamp
}
```

**Validation**:
- `id` unique within the `styleai_wardrobe` array.
- `outfit` passes `OutfitResult` validation.
- `savedAt` parseable as a `Date`.

**Persistence**: `localStorage['styleai_wardrobe'] = JSON.stringify(SavedLook[])`.

**Lifecycle**: Created on "Save to Wardrobe" click in `OutfitResult`. Deleted from
`SavedLookCard`. Read on `WardrobeSection` mount.

---

## Entity 4 — `ChatMessage`

```ts
type ChatRole = 'user' | 'assistant'

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  timestamp: Date
}
```

**Validation**:
- `role` is `'user' | 'assistant'` (literal union, enforced by TS).
- `content` non-empty on send; may be empty while streaming and accreting.
- `timestamp` is a `Date` instance in-memory. Over the wire (POST /api/chat), the client
  sends a simplified `{ role, content }[]`; timestamps stay client-side.

**Persistence**: Session-scoped (component state). No storage across reloads (per Assumptions
in spec).

**Lifecycle**: User message appended on send; assistant message appended with empty content
when the stream starts and mutated token-by-token until the stream closes.

---

## Entity 5 — `RecommendationCard`

```ts
interface RecommendationCard {
  id: string
  outfitName: string
  occasion: string        // display tag; not strictly the Occasion enum
  styleTags: string[]     // 2–4 entries
  gradient: string        // Tailwind class string, e.g. "from-amber-500 to-rose-500"
}
```

**Validation**:
- Exactly 6 cards returned per request (FR-007).
- Each `gradient` is distinct within a response.
- `styleTags.length` in `[2, 4]`.

**Source**: Returned by `POST /api/recommend`. Rendered by `FeaturesSection`.

---

## Cross-entity notes

- **No server-side relationships**: no foreign keys, no joins, no DB. Entity relations are
  purely compositional (e.g., `SavedLook` embeds `OutfitResult` which embeds `OutfitPiece[]`).
- **Wire vs runtime shapes**: `ChatMessage.timestamp` is a `Date` in-memory but is not sent
  over the wire; API contracts document the transport shapes separately in `contracts/`.
- **Enum values for Occasion / Style / Gender / Budget** live as string-literal unions in
  `types/index.ts` and are imported by `OutfitForm` to populate the select fields — single
  source of truth.
