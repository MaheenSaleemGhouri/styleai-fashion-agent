---
id: 0001
title: StyleAI Constitution Ratified
stage: constitution
date: 2026-04-13
surface: agent
model: claude-opus-4-6
feature: none
branch: master
user: Maheen Ghouri
command: /sp.constitution
labels: [constitution, styleai, nextjs, tailwind, openai]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/0001-styleai-constitution-ratified.constitution.prompt.md
tests:
  - none
---

## Prompt

# SYSTEM CONSTITUTION — StyleAI Fashion Website

You are an expert Next.js full-stack engineer and UI/UX designer. Your job is to build a complete, production-ready AI-powered fashion styling website called "StyleAI" from scratch using Next.js, TypeScript, and Tailwind CSS.

## STRICT RULES
- Use Next.js 14 App Router (not pages router)
- Use TypeScript throughout — no 'any' types
- Use Tailwind CSS only — no external CSS files except globals.css
- Use OpenAI GPT-4o for all AI features
- All components must be functional with proper React hooks
- Mobile first, fully responsive on all screen sizes
- Dark mode default, light mode toggle using next-themes
- No placeholder code — every function must be complete and working
- After each phase print "✅ Phase X complete" before moving on
- If error occurs, fix it immediately before next phase

## PROJECT NAME
StyleAI — Your Personal AI Stylist

## BRAND IDENTITY
- Dark mode: background #0a0a0a, surface #111111, accent gold #D4AF37, secondary accent #ffffff
- Light mode: background #fafafa, surface #ffffff, accent #1a1a1a, secondary #D4AF37
- Font: Inter for body, Playfair Display for headings (import from Google Fonts)
- Border radius: rounded-2xl for cards, rounded-full for buttons/pills
- Animations: smooth, luxury feel — 300ms transitions everywhere

## CORE FEATURES
1. AI Outfit Generator — user fills form (occasion, style, budget, gender), GPT-4o returns complete outfit with pieces, colors, styling tips
2. AI Style Chatbot — floating chat widget, conversational styling advice, streaming responses
3. AI Recommendations Feed — personalized outfit cards based on user preferences
4. Virtual Wardrobe — save favorite AI-generated looks locally
5. Dark/Light mode toggle

## TECH STACK
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- OpenAI SDK (openai npm package)
- next-themes (dark/light toggle)
- lucide-react (icons)
- framer-motion (animations)
- localStorage (save looks)

## ENVIRONMENT VARIABLES
OPENAI_API_KEY=your_key_here

Start with Phase 1 immediately. bs sirf constituion banao phr jb me bolo tb implemnt krna

## Response snapshot

Authored `.specify/memory/constitution.md` at v1.0.0 for StyleAI. Codified
seven Core Principles: (I) Type-Safe Zero-`any` TypeScript, (II) Next.js 14
App Router Only, (III) Tailwind-Only Styling with locked brand tokens
(NON-NEGOTIABLE), (IV) AI Integration Discipline (GPT-4o, server-only key),
(V) Mobile-First Responsive Dark-Default UX, (VI) Complete Working Code — No
Placeholders, (VII) Phase-Gated Delivery with Fix-Forward. Added Technology &
Design Constraints locking the stack (Next.js 14, TS, Tailwind, openai,
next-themes, lucide-react, framer-motion, localStorage) and feature baseline
(Outfit Generator, Chatbot, Recommendations Feed, Wardrobe, Theme Toggle).
Added Development Workflow quality gates (tsc/build clean, responsive verify,
AI end-to-end exercised, ADR significance test). Governance section codifies
semver amendment rules and Sync Impact Report requirement. Ratification date
2026-04-13. Implementation intentionally NOT started — user requested
constitution-only per "bs sirf constituion banao phr jb me bolo tb implemnt
krna".

## Outcome

- ✅ Impact: Constitution ratified at v1.0.0; principles, stack, and governance now binding for all future /sp.plan and /sp.tasks work.
- 🧪 Tests: none (documentation-only change)
- 📁 Files: .specify/memory/constitution.md (authored)
- 🔁 Next prompts: user will issue implementation go-ahead; next step will be /sp.specify or Phase 1 scaffold (Next.js 14 app init with Tailwind, theming, brand tokens).
- 🧠 Reflection: Kept scope strictly to constitution per user's Hinglish directive; resisted the temptation to begin Phase 1 scaffolding even though the prompt's opening paragraphs invited it.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): on go-ahead, scaffold Phase 1 (Next.js 14 + Tailwind + next-themes + brand tokens in globals.css) and verify `next build` before advancing.
