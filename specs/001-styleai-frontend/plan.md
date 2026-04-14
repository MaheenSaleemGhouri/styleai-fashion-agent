# Implementation Plan: StyleAI Frontend — AI-Powered Personal Stylist

**Branch**: `001-styleai-frontend` | **Date**: 2026-04-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-styleai-frontend/spec.md`

## Summary

StyleAI is a single-page, Next.js 14 App Router application delivering five AI-powered styling
features: an outfit generator form, a curated recommendations feed, a floating streaming chat
widget, a device-local wardrobe for saved looks, and a dark/light theme toggle. All AI calls go
to OpenAI GPT-4o via three server-only Route Handlers (`/api/outfit`, `/api/chat`,
`/api/recommend`); `/api/chat` uses streaming, the other two return JSON. No database, no auth
— persistence is `localStorage` only. Delivery is phased in 14 strictly-ordered build steps
with a fixed file-creation sequence; each step gate prints `✅ Step X complete` before the next
begins.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode, no `any`), React 18, Node.js 20 LTS (local) / 24 LTS (Vercel Fluid Compute)
**Primary Dependencies**: Next.js 14 (App Router), Tailwind CSS 3.x, `openai` SDK, `next-themes`, `lucide-react`, `framer-motion`
**Storage**: Browser `localStorage` only — key `styleai_wardrobe` for saved looks; no server-side DB in this iteration
**Testing**: `tsc --noEmit` (type gate), `next build` (build gate), manual responsive + a11y verification at 320/375/768/1440 px in both themes, live AI end-to-end exercise per endpoint. No unit-test framework is added in this iteration (phase-gated delivery uses build + manual verification as the quality bar).
**Target Platform**: Modern evergreen browsers (Chromium, Safari, Firefox); mobile-first responsive web. Server runtime is Vercel Fluid Compute (Node.js 24) or equivalent Node host.
**Project Type**: Single Next.js 14 App Router project at repo root (no frontend/backend split — API Route Handlers co-live under `app/api/*`)
**Performance Goals**:
  - First Meaningful Paint < 2.5 s on mid-range mobile / 4G (SC-004)
  - Outfit generation p95 < 15 s (SC-002)
  - Chat streaming first token < 3 s (SC-003)
  - Theme-swap < 300 ms, no FOUC on reload (SC-008)
**Constraints**:
  - `OPENAI_API_KEY` server-only; never shipped to client bundle (FR-016, SC-010)
  - WCAG 2.1 AA contrast + keyboard nav in both themes (FR-014, SC-006)
  - No horizontal scroll at 320/375/768/1440 px (SC-009)
  - `prefers-reduced-motion` honored by all framer-motion animations (FR-015)
**Scale/Scope**:
  - Single homepage route (`/`) + 3 API route handlers
  - ~23 TypeScript source files (per locked file-creation order)
  - Anticipated traffic: public marketing scale, no persistent server state

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Evaluated against `.specify/memory/constitution.md` v1.0.0:

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Type-Safe, Zero-`any` TypeScript | ✅ PASS | Strict mode; every AI payload typed via `types/index.ts`. Build rule: block on `tsc` errors. |
| II. Next.js 14 App Router Only | ✅ PASS | `app/` directory; no `pages/`. API handlers under `app/api/*/route.ts`. |
| III. Tailwind-Only Styling + Brand Tokens (NON-NEGOTIABLE) | ✅ PASS | Single `app/globals.css`; brand hex values + Playfair/Inter + radius tokens match constitution. Dark default + light toggle. |
| IV. AI Integration Discipline | ✅ PASS | All OpenAI calls run inside Route Handlers; `OPENAI_API_KEY` read via `process.env` server-side only; streaming for `/api/chat`; typed request/response. |
| V. Mobile-First, Responsive, Dark-Default UX | ✅ PASS | Mobile-first layout; `next-themes` with `defaultTheme="dark"` and `disableTransitionOnChange={false}`; pre-paint theme via `suppressHydrationWarning` + `attribute="class"`. |
| VI. Complete, Working Code — No Placeholders | ✅ PASS | Each step gate requires a working build (`next build` clean) before advancing. |
| VII. Phase-Gated Delivery with Fix-Forward | ✅ PASS | 14 numbered steps with `✅ Step X complete` gate; errors fixed in-place before next step. |

**Result**: All 7 principles pass without justification exceptions. No entries in Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/001-styleai-frontend/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── outfit.md        # POST /api/outfit contract
│   ├── chat.md          # POST /api/chat (streaming) contract
│   └── recommend.md     # POST /api/recommend contract
├── checklists/
│   └── requirements.md  # Spec-quality checklist (already authored)
└── tasks.md             # Produced by /sp.tasks (NOT by /sp.plan)
```

### Source Code (repository root)

Structure: **Single Next.js 14 App Router project** (no separate backend — Route Handlers live alongside the UI in `app/api/*`).

```text
app/
├── layout.tsx                       # Root layout; ThemeProvider, fonts, metadata
├── page.tsx                         # Homepage composition
├── globals.css                      # Tailwind directives + font vars + scrollbar + smooth-scroll
└── api/
    ├── outfit/route.ts              # POST — structured outfit (JSON mode)
    ├── chat/route.ts                # POST — streaming chat
    └── recommend/route.ts           # POST — 6 recommendation cards

components/
├── layout/
│   ├── Navbar.tsx                   # Sticky, blur, mobile drawer
│   └── Footer.tsx
├── home/
│   ├── HeroSection.tsx              # Full-viewport, floating animated cards
│   ├── FeaturesSection.tsx          # AI Recommendations section (6 gradient cards)
│   └── HowItWorks.tsx               # 3-step explainer
├── outfit/
│   ├── OutfitGenerator.tsx          # Shared-state wrapper (form + result)
│   ├── OutfitForm.tsx               # Occasion/Style/Gender/Budget/Notes
│   └── OutfitResult.tsx             # Name, pieces, tips, palette, Save
├── chat/
│   ├── ChatWidget.tsx               # Floating button + panel
│   ├── ChatMessage.tsx              # User / assistant bubble
│   └── ChatInput.tsx                # Input + send
├── wardrobe/
│   ├── WardrobeSection.tsx          # Grid + empty state
│   └── SavedLookCard.tsx            # Single saved-look card
└── ui/
    ├── ThemeToggle.tsx              # Sun/moon swap
    ├── LoadingSpinner.tsx
    └── Toast.tsx                    # Auto-dismiss success/error

types/
└── index.ts                         # OutfitPiece, OutfitResult, ChatMessage, SavedLook, RecommendationCard

# Config
tailwind.config.ts                   # darkMode: 'class'; fontFamily: sans=Inter, display=Playfair
next.config.ts                       # minimal; images config if needed
tsconfig.json                        # strict + paths
.env.local                           # OPENAI_API_KEY (gitignored)
.env.example                         # template
```

**Structure Decision**: Single-project App Router. Route Handlers co-locate with UI; no separate
backend service is warranted because there is no persistent server state, no authentication,
and all AI access is stateless server-to-OpenAI. This matches Constitution Principle II and
keeps the repository flat.

## Phase 0 Output → [research.md](./research.md)

All Technical Context fields are concrete; there are no unresolved `NEEDS CLARIFICATION` entries.
`research.md` captures decisions (Route Handler vs Server Action, OpenAI JSON mode, streaming
transport, framer-motion reduced-motion strategy, theme no-FOUC strategy).

## Phase 1 Output

- [data-model.md](./data-model.md) — 5 entities (Outfit, OutfitPiece, SavedLook, ChatMessage, RecommendationCard) with field types and validation rules
- [contracts/outfit.md](./contracts/outfit.md), [contracts/chat.md](./contracts/chat.md), [contracts/recommend.md](./contracts/recommend.md)
- [quickstart.md](./quickstart.md) — install, env, dev, smoke test steps

## Build Sequence (from user brief — normative)

14 steps, fixed order, each gated on a clean build. Full detail lives in the user brief captured
in the PHR for this phase; summary here for traceability:

1. Project init (`create-next-app`, deps, tailwind/next config, `.env.local`)
2. `types/index.ts`
3. `app/layout.tsx` (ThemeProvider, fonts, metadata)
4. UI primitives: `ThemeToggle`, `LoadingSpinner`, `Toast`
5. API routes: `/api/outfit`, `/api/chat`, `/api/recommend`
6. `Navbar`
7. `HeroSection`
8. Outfit generator: `OutfitForm` → `OutfitResult` → `OutfitGenerator`
9. `FeaturesSection` (recommendations feed)
10. Chat: `ChatMessage` → `ChatInput` → `ChatWidget`
11. Wardrobe: `SavedLookCard` → `WardrobeSection`
12. `HowItWorks` + `Footer`
13. `app/page.tsx` assembly (global `ChatWidget`)
14. Final polish: smooth-scroll, metadata, `npm run build` clean, responsive + a11y verify

**Execution note**: Per the user's standing instruction ("bs sirf constituion banao phr jb me
bolo tb implement krna"), execution of these steps is deferred until the user issues an
explicit go-ahead. This plan document captures the architecture; tasks.md (produced by
`/sp.tasks`) will expand each step into discrete actionable tasks.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. Table intentionally empty.
