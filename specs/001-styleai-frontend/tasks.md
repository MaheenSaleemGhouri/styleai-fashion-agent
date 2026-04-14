---
description: "Task list for StyleAI Frontend implementation"
---

# Tasks: StyleAI Frontend — AI-Powered Personal Stylist

**Input**: Design documents from `/specs/001-styleai-frontend/`
**Prerequisites**: plan.md (✅), spec.md (✅), research.md (✅), data-model.md (✅), contracts/ (✅), quickstart.md (✅)

**Tests**: Not requested by feature. No test tasks are generated. Quality gate is `tsc --noEmit` + `next build` clean + manual E2E curl + responsive/a11y verification per `quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5)
- File paths are absolute from repo root `C:\Ai clothes website\`

## Path Conventions

Single Next.js 14 App Router project at repo root. `app/`, `components/`, `types/` at top level. Route Handlers under `app/api/*/route.ts`. No separate backend.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and baseline configuration

- [ ] T001 Run `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"` at repo root (accept overwrite of existing scaffolding as needed; keep `.specify/`, `specs/`, `history/`, `CLAUDE.md` intact)
- [ ] T002 Install runtime dependencies: `npm install openai next-themes lucide-react framer-motion`
- [ ] T003 Install dev dependencies: `npm install -D @types/node`
- [ ] T004 Create `.env.local` at repo root with `OPENAI_API_KEY=placeholder` (ensure `.env.local` is gitignored by default)
- [ ] T005 Create `.env.example` at repo root with `OPENAI_API_KEY=your_key_here`
- [ ] T006 [P] Configure `tailwind.config.ts`: set `darkMode: 'class'`; extend `fontFamily.sans = ['var(--font-inter)']` and `fontFamily.display = ['var(--font-playfair)']`; add brand colors if desired
- [ ] T007 [P] Update `next.config.ts` with minimal config (strict mode enabled by default; add any needed image domains)
- [ ] T008 [P] Verify `tsconfig.json` has `"strict": true` and `"noImplicitAny": true`; add `@/*` path alias
- [ ] T009 Run `npm run dev` and confirm default Next.js page renders at `http://localhost:3000` with zero errors (Step 1 gate — print `✅ Step 1 complete`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Types, global styling, and root layout that every user story depends on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Create `types/index.ts` with string-literal union enums (`Occasion`, `StylePreference`, `Gender`, `Budget`) and interfaces `OutfitPiece`, `OutfitResult`, `SavedLook`, `ChatMessage`, `ChatRole`, `RecommendationCard` per `specs/001-styleai-frontend/data-model.md` (Step 2 gate — print `✅ Step 2 complete`)
- [ ] T011 Overwrite `app/globals.css` with Tailwind directives (`@tailwind base; components; utilities`), Google Fonts import fallback is not needed (use `next/font`), custom thin scrollbar styles, `html { scroll-behavior: smooth; }`, and CSS variables for brand tokens (`--color-bg`, `--color-surface`, `--color-accent`) scoped to `:root` (light) and `.dark`
- [ ] T012 Overwrite `app/layout.tsx`: import `Inter` and `Playfair_Display` from `next/font/google` with CSS variables `--font-inter` and `--font-playfair`; set `<html lang="en" suppressHydrationWarning>`; wrap body in a `ThemeProvider` client component (`components/providers/ThemeProvider.tsx`) with `attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`; export `metadata` with title "StyleAI — Your Personal AI Stylist" and a styling-focused description (Step 3 gate — print `✅ Step 3 complete`)
- [ ] T013 [P] Create `components/providers/ThemeProvider.tsx` as a `"use client"` wrapper around `next-themes`'s `ThemeProvider` (isolates the client boundary so `app/layout.tsx` stays a Server Component)
- [ ] T014 [P] Create `components/ui/LoadingSpinner.tsx` — accessible (`role="status"`, `aria-label="Loading"`) spinner using Tailwind animation classes; accepts a `size` prop (`sm` | `md` | `lg`)
- [ ] T015 [P] Create `components/ui/Toast.tsx` — controlled toast with `variant: 'success' | 'error'`, auto-dismiss after 3 s via `useEffect`, `framer-motion` enter/exit with `useReducedMotion` fallback
- [ ] T016 [P] Create `components/ui/ThemeToggle.tsx` — `"use client"`, uses `useTheme()` from `next-themes`; mount-guard to avoid hydration mismatch; sun/moon swap from `lucide-react` with a 300 ms transition; `aria-label="Toggle theme"` (Step 4 gate after T014–T016 all pass — print `✅ Step 4 complete`)
- [ ] T017 Run `npx tsc --noEmit` and `npm run build`; fix any errors before proceeding

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Generate a Complete Outfit from a Short Form (Priority: P1) 🎯 MVP

**Goal**: A visitor can submit the outfit form, receive a structured outfit, and save it to the wardrobe. Delivers the core value proposition.

**Independent Test**: Load the homepage, complete the form with any combination of occasion/style/gender/budget/notes, submit, and confirm a named outfit with ≥4 pieces, 3 styling tips, 4–5 color palette, and a total estimated cost renders within 15 s. Clicking "Save to Wardrobe" persists the look to `localStorage['styleai_wardrobe']`.

### Implementation for User Story 1

- [ ] T018 [US1] Create `app/api/outfit/route.ts` — POST handler per `contracts/outfit.md`: validate request body against the enum unions, call `openai.chat.completions.create` with model `gpt-4o`, `response_format: { type: 'json_object' }`, `temperature: 0.8`, system prompt from the contract, 20 s upstream timeout via `AbortController`; parse response and shape-validate (`pieces.length >= 4`, `stylingTips.length === 3`, `colorPalette.length in [4,5]`); on first validation failure retry once; map errors to 400/429/502/500 per contract
- [ ] T019 [US1] Export a small server-side helper `lib/openai.ts` returning a singleton `OpenAI` client constructed from `process.env.OPENAI_API_KEY` with a guard that throws a descriptive error at module load if the key is missing
- [ ] T020 [P] [US1] Create `components/outfit/OutfitForm.tsx` — `"use client"`; controlled state for `occasion`, `style`, `gender`, `budget`, `notes` typed via the enums from `types/index.ts`; submit posts to `/api/outfit`; while awaiting, render `LoadingSpinner` + "AI is styling your look..."; on error show a `Toast` and preserve form state; on success call the parent's `onResult(outfit)` prop
- [ ] T021 [P] [US1] Create `components/outfit/OutfitResult.tsx` — receives `outfit: OutfitResult | null`; when null renders a muted placeholder; when present renders outfit name (Playfair), pieces list (item/color/brand/priceRange with `lucide-react` icon per piece), three styling tips, 4–5 color palette circles (hex → inline `style={{ backgroundColor }}` is permitted here as a dynamic value per constitution), "Save to Wardrobe" button (writes `SavedLook` to `localStorage['styleai_wardrobe']` with `crypto.randomUUID()` id and ISO `savedAt`; shows success `Toast`), and "Generate Another" button (calls parent's `onGenerateAnother()` prop); framer-motion fade-in with `useReducedMotion` fallback
- [ ] T022 [US1] Create `components/outfit/OutfitGenerator.tsx` — composes `OutfitForm` (left on desktop) + `OutfitResult` (right on desktop; stacked on mobile); owns the shared `outfit` state; exposes an `id="generator"` for anchor links and a section heading "Generate Your Perfect Outfit" (Step 8 gate after T020–T022 — print `✅ Step 8 complete`)
- [ ] T023 [US1] Update `app/page.tsx` to render `<OutfitGenerator />` as the single section (temporary scaffold to enable smoke-testing US1 in isolation before other stories are built)
- [ ] T024 [US1] Run `npx tsc --noEmit` and `npm run build`; E2E-test with `curl -X POST http://localhost:3000/api/outfit -H "Content-Type: application/json" -d '{"occasion":"Date Night","style":"Classic","gender":"Women","budget":"$150-$300","notes":"I own black heels"}'` and confirm a valid `OutfitResult` payload; visually verify save-to-wardrobe writes to `localStorage`

**Checkpoint**: User Story 1 is fully functional and independently demoable. MVP reached.

---

## Phase 4: User Story 2 — Conversational Style Advice via Floating Chat (Priority: P2)

**Goal**: A visitor can open a floating chat widget, choose a suggested prompt or type their own, and receive streaming advice from the AI stylist.

**Independent Test**: Open the widget, confirm 3 seeded prompts appear on first open, send one, and observe assistant tokens arriving progressively (not all at once) within 3 s of send. Close and reopen the widget in the same session and confirm message history is preserved.

### Implementation for User Story 2

- [ ] T025 [US2] Create `app/api/chat/route.ts` — POST streaming handler per `contracts/chat.md`: validate `messages` (non-empty, last role `user`, content ≤ 4000); call OpenAI with `stream: true`, `model: 'gpt-4o'`, `temperature: 0.7`, system prompt from contract; pipe stream chunks to a `ReadableStream` and return as `new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } })`; errors before stream → JSON with appropriate status
- [ ] T026 [P] [US2] Create `components/chat/ChatMessage.tsx` — renders one `ChatMessage`; user bubble right-aligned with gold accent background + dark text; assistant bubble left-aligned with surface background; supports a `streaming` flag that appends a blinking cursor glyph
- [ ] T027 [P] [US2] Create `components/chat/ChatInput.tsx` — controlled text input + send button; Enter submits (Shift+Enter inserts newline); disabled while `streaming` is true; `aria-label="Message StyleAI"`; exposes `onSend(content: string)`
- [ ] T028 [US2] Create `components/chat/ChatWidget.tsx` — `"use client"`; floating circular gold button fixed bottom-right with a pulse animation (`useReducedMotion` fallback); clicking opens a 380×500 panel (full-width on ≤375 px viewports) animated with framer-motion; renders header with "Style Assistant" title + close button; scrollable messages area with auto-scroll-to-latest; input bar; on first open presents 3 suggested prompts ("What should I wear to a job interview?", "Outfit ideas for a beach vacation?", "How to style wide-leg pants?"); on send posts the full `messages` array to `/api/chat` and consumes `response.body.getReader()` appending each decoded chunk to the currently-streaming assistant message; message state lives in component (session-scoped) (Step 10 gate after T026–T028 — print `✅ Step 10 complete`)
- [ ] T029 [US2] Update `app/page.tsx` to render `<ChatWidget />` at the page level (outside the main content flow, fixed positioning handles layering)
- [ ] T030 [US2] Run `npx tsc --noEmit` and `npm run build`; E2E-test with `curl -N -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d '{"messages":[{"role":"user","content":"Outfit for beach?"}]}'` and confirm tokens stream progressively; visually confirm first token < 3 s in the widget

**Checkpoint**: User Stories 1 AND 2 both work independently

---

## Phase 5: User Story 3 — Discover Curated Looks (Priority: P2)

**Goal**: Six diverse recommendation cards populate the homepage feed on mount; clicking "Try This Look" scrolls to the generator.

**Independent Test**: Load the homepage and confirm exactly 6 cards with unique gradients, distinct outfit names, occasion tags, and 2–4 style tags appear within 5 s. Click "Try This Look" and confirm the generator receives the card's values and is scrolled into view.

### Implementation for User Story 3

- [ ] T031 [US3] Create `app/api/recommend/route.ts` — POST handler per `contracts/recommend.md`: call OpenAI with `gpt-4o`, JSON mode, `temperature: 0.9`, 6-card diversity system prompt; validate exactly 6 cards with unique gradients and 2–4 style tags per card; on validation failure or upstream error fall back to an in-file static array of 6 hand-crafted cards so the section never renders empty
- [ ] T032 [P] [US3] Create `components/home/FeaturesSection.tsx` — `"use client"`; heading "Curated For You"; on mount posts to `/api/recommend` and stores `RecommendationCard[]`; renders a responsive grid (1 col < 640 px, 2 cols sm, 3 cols lg); each card uses `bg-gradient-to-br ${card.gradient}` for its background, shows `outfitName` (Playfair), occasion tag pill, style tag pills, and a "Try This Look" button that invokes a global scroll-to-generator behavior (via `document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth' })`); while loading shows 6 shimmering skeletons (Step 9 gate — print `✅ Step 9 complete`)
- [ ] T033 [US3] Update `app/page.tsx` to render `<FeaturesSection />` between `<OutfitGenerator />` and any later sections
- [ ] T034 [US3] Run `npx tsc --noEmit` and `npm run build`; E2E-test with `curl -X POST http://localhost:3000/api/recommend -H "Content-Type: application/json" -d '{}'` and confirm `cards.length === 6`; visually confirm the grid renders within 5 s in the browser

**Checkpoint**: Recommendations feed works alongside generator and chat

---

## Phase 6: User Story 4 — Personal Wardrobe of Saved Looks (Priority: P2)

**Goal**: Users see every outfit they have previously saved; can delete any; see an empty state when none exist.

**Independent Test**: Pre-seed `localStorage['styleai_wardrobe']` with 3 `SavedLook` entries; reload; confirm all three render with correct name/occasion/pieces-preview/date. Delete one; reload; confirm only 2 remain. Clear storage; reload; confirm empty-state illustration + CTA appears.

### Implementation for User Story 4

- [ ] T035 [P] [US4] Create `lib/wardrobe.ts` — typed helpers `readWardrobe(): SavedLook[]`, `saveLook(outfit: OutfitResult): SavedLook`, `deleteLook(id: string): void`; all guarded with try/catch; quota-exceeded errors surface a sentinel so callers can show a "wardrobe full" toast; SSR-safe (return empty on server)
- [ ] T036 [P] [US4] Create `components/wardrobe/SavedLookCard.tsx` — renders one `SavedLook`: outfit name, occasion badge, first 3 pieces (with "+N more" if longer), formatted save date; delete button invokes `onDelete(id)` prop after a `window.confirm` (keyboard accessible); uses Tailwind `rounded-2xl` surface
- [ ] T037 [US4] Create `components/wardrobe/WardrobeSection.tsx` — `"use client"`; heading "Your Saved Looks"; on mount reads wardrobe via `lib/wardrobe`; state holds `SavedLook[]`; renders a responsive grid of `SavedLookCard`; empty state shows a lucide illustration + text + CTA button that scrolls to `#generator`; listens to a `wardrobe:update` custom window event so saves from `OutfitResult` refresh this section without reload (Step 11 gate — print `✅ Step 11 complete`)
- [ ] T038 [US4] Update `components/outfit/OutfitResult.tsx` to dispatch `window.dispatchEvent(new CustomEvent('wardrobe:update'))` after a successful save (tiny change, depends on T035)
- [ ] T039 [US4] Update `app/page.tsx` to render `<WardrobeSection />` after the "How It Works" section
- [ ] T040 [US4] Run `npx tsc --noEmit` and `npm run build`; verify save + delete + reload + empty-state flows in the browser

**Checkpoint**: Wardrobe persists across sessions; integrates cleanly with US1

---

## Phase 7: User Story 5 — Dark/Light Theme Toggle (Priority: P3)

**Goal**: The site defaults to dark mode, a navbar toggle switches themes instantly, the choice persists across reloads, and there is no flash of incorrect theme.

**Independent Test**: Load the site — dark by default. Click theme toggle — switches within 300 ms with no flash. Reload — the chosen theme is applied before first paint. Toggle across every section (hero, generator, recommendations, how-it-works, wardrobe, chat widget) and confirm contrast + legibility in both modes.

### Implementation for User Story 5

- [ ] T041 [US5] Create `components/layout/Navbar.tsx` — `"use client"`; sticky top with `backdrop-blur` and translucent background; left: sparkle icon (`Sparkles` from lucide) + "StyleAI" in Playfair; center (hidden below `md`): nav links Home (`#top`), Generator (`#generator`), Wardrobe (`#wardrobe`), About; right: `<ThemeToggle />` + "Try Free" CTA button (rounded-full gold filled) that scrolls to `#generator`; mobile: hamburger that opens a framer-motion slide-down drawer with the same links (Step 6 gate — print `✅ Step 6 complete`)
- [ ] T042 [US5] Update `app/page.tsx` to render `<Navbar />` at the top (the ThemeProvider from Phase 2 is already in place, so the toggle wires up immediately)
- [ ] T043 [US5] Visually audit every component (Hero, Generator, Result, Recommendations grid, How It Works, Wardrobe, Chat widget, Toasts, Loading spinner) in both themes; fix any contrast issues flagged by Lighthouse a11y; confirm no FOUC on hard reload in either theme

**Checkpoint**: Theme toggle works across the whole application

---

## Phase 8: Homepage Composition & Supporting Sections

**Purpose**: Fill out the remaining static sections and assemble the final homepage

- [ ] T044 [P] Create `components/home/HeroSection.tsx` — full viewport height (`min-h-screen`); centered heading "Your Personal AI Stylist" in Playfair; subheading "Describe your vibe. Get a complete outfit. Instantly."; two CTA buttons: "Generate Outfit" (gold filled, scrolls to `#generator`) and "See Examples" (outlined, scrolls to recommendations); background has 4–6 floating framer-motion outfit cards with gentle infinite Y-axis drift (`useReducedMotion` → static); scroll indicator arrow at bottom (Step 7 gate — print `✅ Step 7 complete`)
- [ ] T045 [P] Create `components/home/HowItWorks.tsx` — 3 numbered steps (Describe → Generate → Style) with lucide icons (`Pencil`, `Sparkles`, `Shirt`); an animated connection line between the steps that draws in on scroll (framer-motion `whileInView`, reduced-motion fallback to static)
- [ ] T046 [P] Create `components/layout/Footer.tsx` — logo + tagline "Built with AI"; links Privacy (`#`), Terms (`#`), Contact (`mailto:`); "Built with AI" pill; copyright `© 2026 StyleAI` (Step 12 gate after T044–T046 — print `✅ Step 12 complete`)
- [ ] T047 Update `app/page.tsx` to the final composition: `<Navbar />` → `<HeroSection />` → `<OutfitGenerator />` → `<FeaturesSection />` → `<HowItWorks />` → `<WardrobeSection />` → `<Footer />`, with `<ChatWidget />` rendered at the end (fixed-positioned so it overlays every section). Each section gets a top-level `id` (`top`, `generator`, `recommendations`, `how-it-works`, `wardrobe`) for anchor navigation (Step 13 gate — print `✅ Step 13 complete`)

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final quality gates; cross-story verification

- [ ] T048 [P] Verify every `"use client"` boundary is necessary; promote back to Server Components where possible (Navbar children that are static, Footer)
- [ ] T049 [P] Audit `grep -r " any" .` across `app/`, `components/`, `lib/`, `types/` — zero hits of bare `any` (Principle I)
- [ ] T050 [P] Add `app/favicon.ico` and any Open Graph metadata in `app/layout.tsx` (`openGraph.title`, `openGraph.description`, `openGraph.images`)
- [ ] T051 [P] Responsive audit at 320 px, 375 px, 768 px, 1440 px — no horizontal scroll, no clipped primary CTA, chat widget collapses to near-full width at ≤375 px (SC-009)
- [ ] T052 [P] Lighthouse accessibility audit ≥ 95 in both themes (SC-006); confirm all interactive elements have visible focus rings
- [ ] T053 Final `npm run build` — clean with zero TypeScript/ESLint errors; final `npm run dev` walkthrough of all 5 user stories (Step 14 gate — print `✅ Step 14 complete — StyleAI is ready!`)
- [ ] T054 Run `specs/001-styleai-frontend/quickstart.md` end-to-end (install → env → curl each endpoint → responsive/theme checks) and confirm every step passes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — run first
- **Foundational (Phase 2)**: depends on Phase 1; BLOCKS all user stories
- **User Story 1 (Phase 3)**: depends on Phase 2 — MVP; independently demoable after T024
- **User Story 2 (Phase 4)**: depends on Phase 2; independent of US1 (may be demoed standalone by rendering only `<ChatWidget />` temporarily)
- **User Story 3 (Phase 5)**: depends on Phase 2; "Try This Look" integration with US1 is a light touch (scroll anchor)
- **User Story 4 (Phase 6)**: depends on Phase 2; uses US1's `OutfitResult.Save` action (T038) but the wardrobe view itself can be demoed with pre-seeded `localStorage`
- **User Story 5 (Phase 7)**: depends on Phase 2 (ThemeProvider already in place); shippable as soon as Navbar exists
- **Phase 8 Composition**: depends on all user stories being code-complete
- **Phase 9 Polish**: depends on Phase 8

### Within Each User Story

- API route first, then client components, then page wiring, then E2E verification
- Components marked [P] within a story can be authored in parallel (different files)

### Parallel Opportunities

- Setup: T006, T007, T008 in parallel after T001–T005
- Foundational: T013, T014, T015, T016 in parallel after T012
- US1: T020, T021 in parallel; T022 depends on both
- US2: T026, T027 in parallel; T028 depends on both
- US4: T035, T036 in parallel; T037 depends on both
- Phase 8: T044, T045, T046 fully parallel
- Phase 9: T048, T049, T050, T051, T052 fully parallel

---

## Parallel Example: User Story 1

```bash
# After T018 (API) + T019 (openai helper) land, run these in parallel:
Task: "Create components/outfit/OutfitForm.tsx with controlled form state and POST /api/outfit integration"
Task: "Create components/outfit/OutfitResult.tsx with outfit render + Save to Wardrobe + Generate Another"
# Then T022 composes them.
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T009)
2. Complete Phase 2: Foundational (T010–T017) — CRITICAL, blocks everything
3. Complete Phase 3: User Story 1 (T018–T024)
4. **STOP and VALIDATE**: Form → AI outfit → Save-to-wardrobe round-trips cleanly
5. Deploy/demo → this is the MVP

### Incremental Delivery

1. MVP lands (US1)
2. Add US2 (chat) → demo
3. Add US3 (recommendations) → demo
4. Add US4 (wardrobe view) → demo
5. Add US5 (theme toggle + navbar) → demo
6. Phase 8 composition → final homepage
7. Phase 9 polish → ship

### Gating Reminder

Per Constitution Principle VII, every `✅ Step X complete` gate requires `npx tsc --noEmit` and `npm run build` to exit 0. Errors fix-forward in-place before the next step.

---

## Notes

- Task count: **54 total** (Setup 9, Foundational 8, US1 7, US2 6, US3 4, US4 6, US5 3, Phase 8 4, Polish 7)
- Per-story breakdown — **US1: 7 tasks (MVP) · US2: 6 · US3: 4 · US4: 6 · US5: 3**
- Parallel opportunities identified in 6 phases (see section above)
- Independent test criteria documented at the top of each user-story phase
- Suggested MVP scope: **User Story 1 only** (T001–T024). The rest are value-add increments.
- Tests: not requested; gate is build-clean + manual E2E verification. If the user requests TDD later, inject `tests/` tasks per story before their implementation tasks.
- Commit cadence: commit after each gate (Step N complete) for clean rollback points.
