---
id: 0003
title: StyleAI Frontend Implementation Plan
stage: plan
date: 2026-04-14
surface: agent
model: claude-opus-4-6
feature: 001-styleai-frontend
branch: 001-styleai-frontend
user: Maheen Ghouri
command: /sp.plan
labels: [plan, styleai, nextjs, architecture, route-handlers, openai, streaming]
links:
  spec: specs/001-styleai-frontend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-styleai-frontend/plan.md
  - specs/001-styleai-frontend/research.md
  - specs/001-styleai-frontend/data-model.md
  - specs/001-styleai-frontend/contracts/outfit.md
  - specs/001-styleai-frontend/contracts/chat.md
  - specs/001-styleai-frontend/contracts/recommend.md
  - specs/001-styleai-frontend/quickstart.md
  - CLAUDE.md
  - history/prompts/001-styleai-frontend/0003-styleai-frontend-implementation-plan.plan.prompt.md
tests:
  - none
---

## Prompt

# BUILD PLAN — StyleAI Fashion Website

## Goal
Build StyleAI step by step in correct dependency order. Every step must be 100% complete before moving to next.

## Step 1 — Project Initialization
(create-next-app, deps, tailwind, env, dev verify)

## Step 2 — TypeScript Types (types/index.ts)

## Step 3 — Root Layout (ThemeProvider, fonts)

## Step 4 — UI Components (ThemeToggle, LoadingSpinner, Toast)

## Step 5 — API Routes (outfit, chat streaming, recommend)

## Step 6 — Navbar

## Step 7 — Hero Section

## Step 8 — Outfit Generator (Form + Result + Generator wrapper)

## Step 9 — AI Recommendations (FeaturesSection)

## Step 10 — Chat Widget (Message + Input + Widget)

## Step 11 — Wardrobe Section (SavedLookCard + WardrobeSection)

## Step 12 — How It Works + Footer

## Step 13 — Main Page Assembly (app/page.tsx)

## Step 14 — Final Polish + Check (smooth scroll, metadata, build)

## FILE CREATION ORDER (23 files, strict)

## RULES
- Strict file order; every component dark + light compatible; no `any`; try/catch in API routes; framer-motion on hero cards, chat panel, outfit result, mobile menu; print completion message after each step; fix all TS errors before advancing.

Start with Step 1 now.

## Response snapshot

Ran `setup-plan.ps1` — plan.md template copied into `specs/001-styleai-frontend/`.
Authored 7 planning artifacts:

1. **plan.md** — Summary + Technical Context (TS 5 strict, Next 14 App Router, Tailwind,
   openai SDK, next-themes, lucide-react, framer-motion; `localStorage` only; Fluid
   Compute Node.js runtime; SC-derived performance targets) + Constitution Check (all 7
   principles PASS, zero Complexity Tracking entries) + locked file tree mirroring the
   user's 23-file order + 14-step build sequence summary.

2. **research.md** — 7 documented decisions: (D1) Route Handlers over Server Actions,
   (D2) OpenAI JSON mode + server-side shape validation, (D3) plain `ReadableStream`
   text/plain transport for chat, (D4) `next-themes` dark-default no-FOUC strategy,
   (D5) framer-motion `useReducedMotion` for a11y, (D6) `localStorage['styleai_wardrobe']`
   JSON array with quota-exceeded handling, (D7) `create-next-app` flags locked. No open
   questions.

3. **data-model.md** — 5 entities (OutfitPiece, OutfitResult, SavedLook, ChatMessage,
   RecommendationCard) with TS shapes, validation rules, lifecycle, and wire vs runtime
   distinctions (e.g., `ChatMessage.timestamp` is `Date` in-memory but never sent to
   server).

4. **contracts/outfit.md** — `POST /api/outfit` contract: typed request, shape-validated
   response, retry-once-on-malformed behavior, error taxonomy (400/429/502/500), OpenAI
   parameters (gpt-4o, JSON mode, temp 0.8, 20 s upstream timeout, 30 s function).

5. **contracts/chat.md** — `POST /api/chat` streaming contract: raw UTF-8 chunk transport
   (no SSE framing), `Cache-Control: no-store` + `X-Accel-Buffering: no`, mid-stream
   failure semantics (client treats truncation as "ended early"), 60 s idle / 120 s
   function timeout.

6. **contracts/recommend.md** — `POST /api/recommend` contract: empty-body request,
   exactly 6 cards with unique gradients, in-process static fallback on validation
   failure, temp 0.9 for diversity.

7. **quickstart.md** — 8-section setup guide (init, env, config, dev, per-step smoke
   test, E2E curl verifications, responsive+theme+a11y verify, production build) plus
   troubleshooting (401, FOUC, non-streaming chat, rogue `any`).

Ran `update-agent-context.ps1 -AgentType claude` — CLAUDE.md updated with language,
framework, and storage entries for the feature.

**Execution deferred**: Despite the user brief saying "Start with Step 1 now", the
standing instruction from the constitution prompt ("bs sirf constituion banao phr jb me
bolo tb implemnt krna") still applies. `/sp.plan` produces architectural artifacts; code
implementation waits for an explicit go-ahead. Plan documents this deferral explicitly so
`/sp.tasks` can pick up cleanly when the user gives the green light.

## Outcome

- ✅ Impact: Feature 001-styleai-frontend is plan-complete. All 7 constitutional principles pass the Constitution Check pre- and post-design. Ready for `/sp.tasks`.
- 🧪 Tests: none (plan-only phase)
- 📁 Files: 7 planning artifacts + CLAUDE.md agent context update
- 🔁 Next prompts: `/sp.tasks` to expand the 14 build steps into a dependency-ordered task list; `/sp.adr "Route Handlers + plain streaming transport"` optional if we want to durably record D1/D3 together (minor significance; would group well).
- 🧠 Reflection: D3's choice (plain text/plain streaming over the AI SDK) is the biggest deferred decision — simpler today, but a future migration to `ai`/`useChat` is worth flagging when we add features like message editing or tool calls. Flagged in research.md alternatives.

## Evaluation notes (flywheel)

- Failure modes observed: none in this phase. `setup-plan.ps1` and `update-agent-context.ps1` both succeeded cleanly this time (unlike `create-new-feature.ps1` in the spec phase).
- Graders run and results (PASS/FAIL): Constitution Check — PASS 7/7.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): once `/sp.tasks` runs, verify each of the 14 build steps maps cleanly to ≥1 task with explicit dependencies on prior tasks/files.
