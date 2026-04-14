# Quickstart: StyleAI Frontend

**Feature**: 001-styleai-frontend
**Audience**: Developer setting up the project locally for the first time.
**Prerequisites**: Node.js 20 LTS (or 24 LTS), npm 10+, an OpenAI API key with GPT-4o access.

---

## 1. Initialize the project (once)

From the repository root (`C:\Ai clothes website`):

```bash
npx create-next-app@latest styleai --typescript --tailwind --eslint --app --src-dir=false
cd styleai
npm install openai next-themes lucide-react framer-motion
npm install -D @types/node
```

> **Note**: this creates a `styleai/` subdirectory. If the product owner prefers the app at
> the repo root instead, adjust by running `create-next-app` with `.` as the target and
> confirming folder contents first.

## 2. Environment

Create `.env.local` in the app directory:

```bash
OPENAI_API_KEY=sk-...your real key...
```

Create `.env.example` (committed) with:

```bash
OPENAI_API_KEY=your_key_here
```

Confirm `.env.local` is gitignored (Next.js default gitignore already excludes it).

## 3. Config files

- `tailwind.config.ts`: set `darkMode: 'class'`; add `fontFamily.sans = ['var(--font-inter)']`
  and `fontFamily.display = ['var(--font-playfair)']`.
- `app/globals.css`: Tailwind directives, custom scrollbar, `html { scroll-behavior: smooth }`,
  CSS variables for brand tokens in `:root` and `.dark`.

## 4. Dev server

```bash
npm run dev
```

Visit `http://localhost:3000`. Expected initial result: default Next.js page, no errors in
terminal or browser console. This completes **Step 1 — Project Initialization**.

## 5. Smoke-test each phase

After each of the 14 build steps in `plan.md`:

```bash
npx tsc --noEmit    # type gate
npm run build       # build gate
```

Both must exit 0 before moving on. Print `✅ Step X complete` in the terminal before
starting the next step (Principle VII).

## 6. End-to-end AI verification (after Step 5)

Once the API routes exist:

```bash
# Outfit generator
curl -X POST http://localhost:3000/api/outfit \
  -H "Content-Type: application/json" \
  -d '{"occasion":"Date Night","style":"Classic","gender":"Women","budget":"$150-$300","notes":"I own black heels"}'

# Recommendations (6 cards)
curl -X POST http://localhost:3000/api/recommend -H "Content-Type: application/json" -d '{}'

# Streaming chat (tokens print progressively)
curl -N -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What should I wear to a job interview?"}]}'
```

Each endpoint must return a well-formed payload matching `contracts/*.md`.

## 7. Responsive + theme verification (Step 14)

In the browser:

1. Open DevTools, toggle device toolbar.
2. Verify 320 px, 375 px, 768 px, 1440 px — no horizontal scroll, no clipped CTAs.
3. Toggle the theme in the navbar — every section survives the swap in both modes.
4. Reload the page — the chosen theme persists with no flash.
5. Lighthouse a11y pass ≥ 95 in both themes.

## 8. Production build

```bash
npm run build
npm run start
```

`npm run build` must finish with no TypeScript errors and no ESLint errors that block the
build (Principle VI + VII).

---

## Troubleshooting

- **"OpenAI 401"**: `OPENAI_API_KEY` is missing, misspelled, or not loaded — restart the dev
  server after changing `.env.local`.
- **FOUC on reload**: confirm `<ThemeProvider attribute="class" defaultTheme="dark">` wraps
  the layout and `suppressHydrationWarning` is set on `<html>`.
- **Chat renders in one block (no streaming)**: check that the handler returns a
  `ReadableStream` body and that the client reads via `response.body.getReader()`.
- **"`any` appears in build output"**: Principle I violation — fix before proceeding.
