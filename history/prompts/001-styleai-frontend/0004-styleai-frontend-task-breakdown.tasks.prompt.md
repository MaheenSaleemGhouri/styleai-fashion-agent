---
id: 0004
title: StyleAI Frontend Task Breakdown
stage: tasks
date: 2026-04-14
surface: agent
model: claude-opus-4-6
feature: 001-styleai-frontend
branch: 001-styleai-frontend
user: Maheen Ghouri
command: /sp.tasks
labels: [tasks, styleai, nextjs, mvp, user-stories]
links:
  spec: specs/001-styleai-frontend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-styleai-frontend/tasks.md
  - history/prompts/001-styleai-frontend/0004-styleai-frontend-task-breakdown.tasks.prompt.md
tests:
  - none
---

## Prompt

(empty user input — /sp.tasks invoked with no additional arguments after the plan phase)

## Response snapshot

Ran `check-prerequisites.ps1 -Json` → confirmed FEATURE_DIR + presence of research.md,
data-model.md, contracts/, quickstart.md. Authored `specs/001-styleai-frontend/tasks.md`
containing **54 tasks** across 9 phases.

**Phase layout**:
- Phase 1 — Setup: T001–T009 (create-next-app, deps, env, config, dev verify)
- Phase 2 — Foundational: T010–T017 (types, globals.css, layout + ThemeProvider split,
  UI primitives: ThemeToggle, LoadingSpinner, Toast) — **blocks all user stories**
- Phase 3 — US1 Outfit Generator (P1, MVP): T018–T024 (7 tasks; `/api/outfit` handler,
  `lib/openai.ts`, OutfitForm, OutfitResult, OutfitGenerator wrapper, page scaffold, E2E)
- Phase 4 — US2 Chat Widget (P2): T025–T030 (6 tasks; streaming `/api/chat`, message /
  input / widget components, page wiring, E2E streaming curl)
- Phase 5 — US3 Recommendations (P2): T031–T034 (4 tasks; `/api/recommend` with static
  fallback, FeaturesSection grid, page wiring, E2E)
- Phase 6 — US4 Wardrobe (P2): T035–T040 (6 tasks; `lib/wardrobe.ts` helpers,
  SavedLookCard, WardrobeSection, custom-event hook from US1 save action)
- Phase 7 — US5 Theme Toggle + Navbar (P3): T041–T043 (3 tasks; Navbar with mobile
  drawer + theme toggle wiring + full-app theme audit)
- Phase 8 — Homepage Composition: T044–T047 (HeroSection, HowItWorks, Footer, final
  page.tsx assembly)
- Phase 9 — Polish: T048–T054 (client boundary audit, `any` audit, metadata, responsive
  audit, Lighthouse a11y ≥ 95, final build, quickstart walkthrough)

**Format compliance**: every task uses the required `- [ ] TNNN [P?] [USN?] <description
with file path>` format. `[P]` markers placed only where tasks touch different files with
no incomplete dependencies. `[USN]` labels applied only to user-story phase tasks (not
Setup/Foundational/Composition/Polish).

**Parallel opportunities** identified in 6 phases (explicit list at end of tasks.md).

**MVP scope**: User Story 1 only (T001–T024). Rest are value-adding increments.

**Independent test criteria**: each user-story phase has a one-paragraph "Independent
Test" header that a QA engineer could execute without knowledge of the other stories.

**Traceability to constitution**: every `✅ Step X complete` gate maps to the 14-step
build sequence in plan.md; each gate reaffirms the Principle VII tsc+build requirement.

**Test tasks**: deliberately omitted — not requested, and the constitution does not
mandate unit tests in v1.0.0. Build-clean + E2E curl + manual responsive/a11y verification
are the quality bar per quickstart.md.

## Outcome

- ✅ Impact: Feature 001-styleai-frontend has an executable, dependency-ordered task list. User can run `/sp.implement` whenever they're ready.
- 🧪 Tests: none (not requested; manual E2E gates documented instead)
- 📁 Files: specs/001-styleai-frontend/tasks.md (authored)
- 🔁 Next prompts: `/sp.implement` to execute tasks sequentially; or the user can cherry-pick the MVP (T001–T024) for a first demo.
- 🧠 Reflection: Added a small architectural tweak not in the original brief — split ThemeProvider into its own client component (T013) so app/layout.tsx stays a Server Component. This is idiomatic App Router and avoids a whole-tree client boundary regression. Flagged in T012/T013 descriptions.

## Evaluation notes (flywheel)

- Failure modes observed: none. Script ran cleanly this time.
- Graders run and results (PASS/FAIL): format audit — all 54 tasks match required checklist pattern.
- Prompt variant (if applicable): n/a (empty user input)
- Next experiment (smallest change to try): first implementation task (T001 `create-next-app` at repo root) — need to verify the scaffolder handles a non-empty directory (specs/, history/, .specify/ present). Plan assumes it does; if not, the fallback is `create-next-app` into a temp dir and merge.
