# Phase 0 Research: StyleAI Frontend

**Feature**: 001-styleai-frontend
**Date**: 2026-04-14
**Status**: Complete — no unresolved `NEEDS CLARIFICATION` entries.

All Technical Context fields resolved directly from the ratified constitution (v1.0.0) and the
user-supplied build plan. The decisions below document the non-trivial choices made while
composing the plan.

---

## D1 — Route Handlers vs Server Actions for AI endpoints

**Decision**: Next.js 14 App Router **Route Handlers** (`app/api/*/route.ts`) for all three AI
endpoints.

**Rationale**:
- `/api/chat` returns a **streaming** response; streaming from Server Actions via
  `useFormState`/`useActionState` is awkward and not the idiomatic path. Route Handlers
  expose a native `Response` with a `ReadableStream` body.
- `/api/outfit` and `/api/recommend` are plain JSON POST; Route Handlers unify the mental
  model (one pattern, three endpoints).
- Route Handlers naturally live in Fluid Compute (default Node.js runtime). No Edge Runtime
  needed — Fluid Compute gives the same region + full Node, per knowledge-update context.

**Alternatives considered**:
- **Server Actions**: ruled out for streaming; introducing a split (Actions for 2 endpoints,
  Handler for chat) violates the single-pattern preference.
- **Edge Functions**: explicitly non-recommended per current Vercel guidance; offers no
  advantage here.

---

## D2 — OpenAI JSON Mode for structured endpoints

**Decision**: Use `response_format: { type: "json_object" }` on GPT-4o calls for
`/api/outfit` and `/api/recommend`; validate the parsed payload against the typed shape
before returning.

**Rationale**:
- Eliminates markdown-wrapped-JSON parsing failures.
- Lets the Route Handler return the parsed object directly with confidence.
- Runtime validation (simple shape check — required fields + array lengths) enforces the
  contract defined in `data-model.md` and covers the "AI returns malformed or incomplete
  data" edge case from the spec.

**Alternatives considered**:
- **Free-form completion + regex JSON extraction**: brittle; increases retry logic surface.
- **OpenAI function calling / tools**: heavier than needed for a fixed schema per endpoint.
- **Structured Outputs (JSON Schema mode)**: viable and stricter, but `json_object` + inline
  validation is simpler for three endpoints and meets FR-003/FR-007 today. Can be upgraded
  later without a contract change.

---

## D3 — Chat streaming transport

**Decision**: Return the OpenAI streaming chat completion directly as a `Response` whose body
is a text/plain `ReadableStream` of decoded deltas; client consumes via `fetch` + a
`ReadableStreamDefaultReader`, appending each chunk to the currently-streaming assistant
message.

**Rationale**:
- Simplest thing that works; no additional SDK required on the client.
- Keeps `OPENAI_API_KEY` server-only (FR-016 / SC-010).
- Covers SC-003 (first token < 3 s) — latency is dominated by OpenAI TTFB.

**Alternatives considered**:
- **AI SDK (`ai` / `useChat`)**: rich, but not yet listed in the constitution's locked stack.
  Not introducing it in this iteration to honor the "smallest viable diff" principle. May
  be re-evaluated in a future amendment.
- **Server-Sent Events (SSE) formatting**: unnecessary structure for a single-consumer UI.

---

## D4 — Theme: dark-default, no FOUC

**Decision**: Wrap the app in `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>` from `next-themes`; add `suppressHydrationWarning` on `<html>`;
expose `ThemeToggle` via `useTheme()` with a mount-guard to avoid hydration-mismatch on the
icon swap.

**Rationale**:
- Constitution Principle V mandates dark default, and FR-012 + SC-008 require pre-paint theme
  with no flicker.
- `next-themes` injects the class before React hydrates via its inline script; the
  mount-guard is the standard workaround for the icon toggle's SSR/CSR divergence.

**Alternatives considered**:
- **`enableSystem={true}`**: explicitly rejected — spec says dark is default; respecting OS
  would violate first-paint-dark expectation.
- **Custom script in `<head>`**: reinvents `next-themes`; no justification.

---

## D5 — `prefers-reduced-motion` strategy

**Decision**: Use framer-motion's built-in `useReducedMotion()` in the three animated
surfaces (HeroSection floating cards, chat panel open/close, OutfitResult fade-in). When
reduced motion is preferred, animations collapse to instant opacity/position changes with
zero duration.

**Rationale**:
- FR-015 + a11y gate (SC-006) require honoring the OS setting.
- `useReducedMotion` is the idiomatic hook; no ad-hoc CSS media queries needed alongside
  framer-motion.

**Alternatives considered**:
- **`@media (prefers-reduced-motion)` in Tailwind only**: covers CSS transitions but not
  framer-motion imperative animations.

---

## D6 — Local persistence format and schema

**Decision**: `localStorage` key `styleai_wardrobe` stores a JSON-serialized `SavedLook[]`.
Reads are wrapped in a try/catch; unparseable storage is treated as empty. Every mutation
writes the full array back (small volume, no need for incremental storage).

**Rationale**:
- Matches FR-005/FR-006 exactly.
- Handles the "storage quota exceeded" edge case: caught error triggers a user-facing
  toast with "wardrobe full — delete a look to add this one."

**Alternatives considered**:
- **IndexedDB**: overkill; wardrobe size bounded by user behavior (tens of looks).
- **Per-look keys (`styleai_wardrobe:<id>`)**: more moving parts, no benefit here.

---

## D7 — `create-next-app` flags

**Decision**: Initialize via `npx create-next-app@latest styleai --typescript --tailwind --eslint --app --src-dir=false`, then `npm install openai next-themes lucide-react framer-motion` and `npm install -D @types/node`.

**Rationale**:
- Matches user brief Step 1 exactly.
- `--src-dir=false` places `app/`, `components/`, `types/` at repo root, matching the
  locked file-creation order.
- `--app` enforces Constitution Principle II.

**Alternatives considered**: none — flags are locked by the user brief.

---

## Open questions

None. Proceed to Phase 1.
