---
id: 0002
title: StyleAI Frontend Specification
stage: spec
date: 2026-04-14
surface: agent
model: claude-opus-4-6
feature: 001-styleai-frontend
branch: 001-styleai-frontend
user: Maheen Ghouri
command: /sp.specify
labels: [spec, styleai, frontend, outfit-generator, chat, wardrobe, recommendations]
links:
  spec: specs/001-styleai-frontend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-styleai-frontend/spec.md
  - specs/001-styleai-frontend/checklists/requirements.md
  - history/prompts/001-styleai-frontend/0002-styleai-frontend-specification.spec.prompt.md
tests:
  - none
---

## Prompt

# FRONTEND SPECIFICATION — StyleAI Fashion Website

## Tech Stack
- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- OpenAI GPT-4o
- next-themes, lucide-react, framer-motion

## App Structure
app/
├── layout.tsx          # Root layout, ThemeProvider, fonts
├── page.tsx            # Homepage
├── globals.css         # Tailwind directives + custom styles
├── api/
│   ├── outfit/
│   │   └── route.ts    # POST — AI outfit generator
│   ├── chat/
│   │   └── route.ts    # POST — AI chatbot streaming
│   └── recommend/
│       └── route.ts    # POST — AI recommendations
components/
├── layout/ (Navbar, Footer)
├── home/ (HeroSection, FeaturesSection, HowItWorks)
├── outfit/ (OutfitGenerator, OutfitForm, OutfitResult)
├── chat/ (ChatWidget, ChatMessage, ChatInput)
├── wardrobe/ (WardrobeSection, SavedLookCard)
├── ui/ (ThemeToggle, LoadingSpinner, Toast)
types/index.ts

## Page Sections (Homepage)
1. Navbar  2. Hero Section  3. Outfit Generator  4. AI Recommendations
5. How It Works  6. Wardrobe  7. Footer

## Component Specifications
Navbar (logo, nav links, theme toggle, CTA, mobile drawer), HeroSection (full-viewport, headings,
two CTAs, floating animated cards), OutfitGenerator (form + result panels), OutfitForm (occasion,
style, gender, budget, notes), OutfitResult (name, pieces, tips, palette, save/generate-another
buttons), Recommendations (6 gradient cards), ChatWidget (floating, streaming, 3 seeded prompts),
WardrobeSection (localStorage, empty state, delete), ThemeToggle, Footer.

## TypeScript Interfaces
OutfitPiece, OutfitResult, ChatMessage, SavedLook, RecommendationCard.

## API Routes
POST /api/outfit (JSON mode), POST /api/chat (streaming), POST /api/recommend (6 cards).

## Responsive Breakpoints
Mobile <768px, Tablet 768–1024px, Desktop >1024px.

## Response snapshot

Created feature branch `001-styleai-frontend` (via create-new-feature.ps1; minor JSON-output
glitch on the PS side but branch + specs/spec.md + history/prompts dir all in place).

Authored `specs/001-styleai-frontend/spec.md` translating the user's implementation-heavy brief
into a technology-agnostic product spec:

- 5 prioritised user stories (P1: outfit generator; P2: chat widget, recommendations, wardrobe;
  P3: theme toggle), each with independent-test statement and 3–4 acceptance scenarios.
- 9 explicit edge cases (malformed AI output, quota-exceeded storage, streaming interruption,
  reduced-motion, narrow mobile, keyboard-only, repeated submits, oversized notes input,
  offline/unreachable AI).
- 17 functional requirements (FR-001–FR-017) covering page order, form fields, outfit shape,
  save-to-wardrobe, 6-card recommendations grid, floating streaming chat, theme persistence
  before first paint, mobile-first responsive, WCAG 2.1 AA, prefers-reduced-motion, server-only
  AI credentials, locked brand tokens.
- 5 Key Entities (Outfit, Outfit Piece, Saved Look, Chat Message, Recommendation Card).
- 10 measurable, tech-agnostic success criteria (time-to-first-outfit, p95 generation latency,
  streaming start latency, FCP/TTI on mid-range mobile/4G, recommendation load time,
  a11y audit pass, save-to-wardrobe conversion target, theme-swap speed, responsive viewport
  coverage, credential-leak audit).
- Assumptions block (no auth, device-local wardrobe, English only, no payments, session-scoped
  chat) and explicit Out-of-Scope list (accounts, payments, image generation, i18n, native mobile,
  admin).

Authored `specs/001-styleai-frontend/checklists/requirements.md` — every quality gate passes on
first iteration; zero [NEEDS CLARIFICATION] markers required. Notes section records the
deliberate tech-to-product translation rationale.

## Outcome

- ✅ Impact: Feature 001-styleai-frontend is spec-ready; planning phase can begin on user's go-ahead.
- 🧪 Tests: none (spec-only phase — acceptance scenarios documented for test generation during /sp.tasks)
- 📁 Files: specs/001-styleai-frontend/spec.md (authored), specs/001-styleai-frontend/checklists/requirements.md (authored), history/prompts/001-styleai-frontend/ (created)
- 🔁 Next prompts: `/sp.plan` to produce architectural plan + Constitution Check; optionally `/sp.clarify` first if the user wants to tighten any of the 17 FRs before planning.
- 🧠 Reflection: User's input was ~90% implementation detail. Resisted copying that verbatim into the spec; translated to WHAT/WHY and deferred stack decisions to the plan phase (where they're already locked by the constitution). Preserved brand tokens in FR-017 because they are product identity, not implementation.

## Evaluation notes (flywheel)

- Failure modes observed: create-new-feature.ps1 ExitCode 1 on JSON stringify of the long feature
  description, but the branch + specs dir + template copy all completed before the failure —
  outputs are correct despite non-zero exit. Future runs should pass a short description string
  and attach the long brief as a separate file to avoid the PowerShell positional-arg edge case.
- Graders run and results (PASS/FAIL): quality checklist self-audit — PASS (17/17 items).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): on go-ahead, run /sp.plan and verify Constitution
  Check against the 7 principles ratified in v1.0.0.
