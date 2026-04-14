<!--
SYNC IMPACT REPORT
==================
Version change: none → 1.0.0 (initial ratification)
Bump rationale: First formal adoption of the StyleAI constitution; no prior
semantic version existed, so we start at 1.0.0 per MAJOR.MINOR.PATCH policy.

Modified principles: n/a (initial adoption)
Added sections:
  - Core Principles (I–VII)
  - Technology & Design Constraints
  - Development Workflow & Quality Gates
  - Governance
Removed sections: none

Templates requiring updates:
  - .specify/templates/plan-template.md  ⚠ pending (verify "Constitution Check"
    references StyleAI principles — type-safety, AI-integration discipline,
    responsive/a11y, environment hygiene)
  - .specify/templates/spec-template.md  ⚠ pending (confirm UX/a11y + mobile
    responsiveness sections are mandatory)
  - .specify/templates/tasks-template.md ⚠ pending (ensure tasks include
    accessibility + responsive verification categories)
  - .specify/templates/commands/*.md     ⚠ pending (no action required unless
    agent-specific references exist)
  - README.md / docs/quickstart.md       ⚠ pending (add link once created)

Follow-up TODOs:
  - TODO(RATIFICATION_DATE): Confirmed as 2026-04-13 per session date; update
    if the product owner intends a different historical adoption date.
-->

# StyleAI Constitution

## Core Principles

### I. Type-Safe, Zero-`any` TypeScript
All application code MUST be written in TypeScript with `strict` mode enabled.
The `any` type is forbidden in product code; use `unknown` with narrowing,
discriminated unions, or explicit interfaces. Public function signatures,
React component props, API route handlers, and AI response payloads MUST be
typed end-to-end. Rationale: type safety is the primary defense against
silent UI regressions and malformed AI responses in a product whose UX depends
on trustworthy generative output.

### II. Next.js 14 App Router Only
The project MUST use the Next.js 14 App Router (`app/` directory). The Pages
Router (`pages/`) MUST NOT be introduced. Server Components are the default;
Client Components MUST be opted into explicitly with `"use client"` only where
interactivity, browser APIs, or hooks are required. Rationale: a single
routing paradigm eliminates drift and unlocks streaming, server actions, and
the modern caching model StyleAI depends on.

### III. Tailwind-Only Styling with Brand Tokens (NON-NEGOTIABLE)
All styling MUST be expressed via Tailwind CSS utilities or Tailwind-composed
class strings. The only permitted stylesheet is `app/globals.css`, reserved
for Tailwind directives, CSS variables, and font declarations. External CSS
files, CSS-in-JS runtime libraries, and inline `style` props (except for
dynamic computed values that cannot be expressed in Tailwind) are forbidden.
The brand token palette is fixed:
  - Dark: bg `#0a0a0a`, surface `#111111`, accent `#D4AF37`, secondary `#ffffff`
  - Light: bg `#fafafa`, surface `#ffffff`, accent `#1a1a1a`, secondary `#D4AF37`
  - Fonts: Inter (body), Playfair Display (headings) via Google Fonts
  - Radius: `rounded-2xl` cards, `rounded-full` pills/buttons
  - Motion: 300ms transitions, luxury easing
Rationale: a single styling system and locked token set keep the "luxury"
visual identity consistent across every AI-generated surface.

### IV. AI Integration Discipline
All AI features MUST use OpenAI GPT-4o via the official `openai` SDK. The
`OPENAI_API_KEY` MUST be read from environment variables server-side only and
MUST NEVER be exposed to the client bundle. Every AI call MUST:
  - Run inside a Next.js Route Handler or Server Action (never client-side).
  - Define a typed request and response contract.
  - Handle streaming where user-facing latency matters (chatbot, generator).
  - Fail gracefully with a user-visible error state — no silent failures.
Rationale: credential safety and deterministic UX require AI access to be
centralized, typed, and observable.

### V. Mobile-First, Responsive, Dark-Default UX
Every view MUST be designed mobile-first and verified responsive from 320px
through desktop breakpoints. Dark mode is the default theme; light mode is
togglable via `next-themes` with no flash of incorrect theme on load.
Interactive elements MUST meet WCAG 2.1 AA contrast at both themes and MUST
be keyboard-accessible. Rationale: StyleAI's audience browses primarily on
mobile; inaccessible or broken-on-mobile features are treated as defects.

### VI. Complete, Working Code — No Placeholders
Shipped code MUST be end-to-end functional. `TODO`, stub returns,
mocked-away handlers, commented-out logic, or "will implement later"
comments are forbidden in merged code. Every component MUST render real
behavior; every handler MUST perform real work. Rationale: StyleAI is built
in phased increments — each phase MUST be demonstrable on its own merits.

### VII. Phase-Gated Delivery with Fix-Forward Policy
Work is delivered in numbered phases. A phase is complete only when it
compiles, type-checks, and runs without errors in local dev. The agent MUST
print `✅ Phase X complete` before advancing to the next phase. If an error
is encountered mid-phase, it MUST be fixed immediately before new work is
started — no phase may be left in a broken state. Rationale: phase gates
keep the build demoable at every checkpoint and prevent defect compounding.

## Technology & Design Constraints

Mandatory stack (substitutions require a constitutional amendment):
  - Runtime/framework: Next.js 14 (App Router), React 18, TypeScript strict
  - Styling: Tailwind CSS; `globals.css` as the sole stylesheet
  - AI: OpenAI SDK (`openai`) targeting GPT-4o
  - Theming: `next-themes`
  - Icons: `lucide-react`
  - Motion: `framer-motion` (300ms standard, respect `prefers-reduced-motion`)
  - Persistence: browser `localStorage` for the Virtual Wardrobe (no server DB
    in the initial scope)

Environment & secrets:
  - `OPENAI_API_KEY` is required, loaded from `.env.local`, and MUST NOT be
    committed or referenced in client components.
  - A `.env.example` file MUST document every required variable.

Feature scope baseline (MUST all be present at v1):
  1. AI Outfit Generator (form → GPT-4o → structured outfit response)
  2. AI Style Chatbot (floating widget, streaming responses)
  3. AI Recommendations Feed (personalized outfit cards)
  4. Virtual Wardrobe (save/remove looks via `localStorage`)
  5. Dark/Light theme toggle

## Development Workflow & Quality Gates

  - Smallest viable diff: no unrelated refactors inside a feature change.
  - Every PR/phase MUST pass `tsc --noEmit` and `next build` without errors
    before being marked complete.
  - UI changes MUST be visually verified at mobile (≤375px), tablet, and
    desktop widths in both themes.
  - AI endpoints MUST be exercised end-to-end (real request/response)
    before the owning phase is closed.
  - Architectural decisions meeting the three-part significance test
    (impact, alternatives, scope) MUST be proposed as ADRs via
    `/sp.adr <title>` — never auto-created.
  - Every user prompt MUST produce a PHR under `history/prompts/` per the
    routing rules in `CLAUDE.md` (constitution / `<feature>` / general).

## Governance

This constitution supersedes prior informal conventions for StyleAI. Amendments
MUST:
  1. Be proposed as a documented change (PR or ADR) citing the principle or
     section affected.
  2. Include a Sync Impact Report (as an HTML comment at the top of this file)
     describing version change, modified/added/removed sections, and templates
     requiring follow-up.
  3. Follow semantic versioning for the constitution version:
     - MAJOR: backward-incompatible governance/principle removal or redefinition
     - MINOR: new principle or materially expanded section
     - PATCH: clarifications, wording, or typo fixes
  4. Update `LAST_AMENDED_DATE` to the ISO date of the change; retain the
     original `RATIFICATION_DATE`.

Compliance review: every `/sp.plan` and `/sp.tasks` invocation MUST verify
alignment with the Core Principles. Non-compliant plans MUST be revised or
explicitly justified with a complexity rationale recorded in the plan.

Runtime development guidance lives in `CLAUDE.md`; when this constitution and
`CLAUDE.md` conflict, the constitution wins and `CLAUDE.md` MUST be updated.

**Version**: 1.0.0 | **Ratified**: 2026-04-13 | **Last Amended**: 2026-04-13
