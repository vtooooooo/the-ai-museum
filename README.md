# The AI Museum

*From artificial intelligence to human possibility.*

An independent, interactive digital museum about AI and Claude. Visitors walk five wings and ten
galleries, follow the story of Maya, Alex, Sarah and the AI system Atlas at Nova Industries, and
learn by doing — forty hands-on exhibits, each with a consequence, a revelation and a deeper layer.

> **Independent project.** The AI Museum is an educational exhibition inspired by Anthropic
> Academy courses. It is **not** affiliated with, endorsed by or an official product of Anthropic.
> The passport souvenir is a keepsake, **not** a credential or certification. Nova Industries and
> its people are fictional; every AI-like output is a labelled, deterministic simulation — the
> site makes no live AI calls.

## Features

- **Ten galleries, forty exhibits** across five wings (Discovery, Technology, Engineering,
  Connection, Transformation). Each gallery follows the same arc: arrival → story → discovery →
  interaction → consequence → revelation → deeper layer → reflection → souvenir → exploration.
- **Varied mechanics**: token prediction, evidence checking, context budgets, sorting, building,
  permission gates, autonomy dials, signal tracing, pilot design, J-curves and more — no two
  exhibits play the same way.
- **Interactive museum map** (SVG floor plan; every room is a named, keyboard-reachable link) showing visited,
  in-progress and completed rooms. Nothing is locked; every room is reachable directly by URL.
- **Explorer Passport**: ten gallery stamps and overall progress (exhibit-level progress is still tracked and shown in each gallery), optional name, resume where you
  left off, reset with confirmation. Stored only in `localStorage` (versioned, validated,
  self-repairing); works — without saving — when storage is blocked.
- **Downloadable souvenir**: a 1200×630 PNG journey card (or completion souvenir when all ten
  stamps are collected), rendered client-side on a canvas.
- **About & attribution** page covering purpose, independence, fiction, product-detail caveats,
  privacy and credits.
- **Accessible by design**: WCAG 2.2 AA colour contrast (unit-tested), full keyboard and touch
  paths for every interaction (drag-and-drop is an enhancement only), skip link, live regions,
  reduced-motion support, mobile layouts without horizontal scroll.
- **Static and private**: no backend, accounts, analytics, cookies or API keys. Every route is
  prerendered.

## Architecture

| Layer | Location | Notes |
| --- | --- | --- |
| Routes | `src/app` | Next.js 16 App Router, fully static (`generateStaticParams`, `dynamicParams = false`) |
| Content | `src/content` | Wings, characters, galleries and all exhibit copy as typed data; `catalog.ts` builds the slim client view |
| Simulations | `src/sim/gNN` | Pure, deterministic rule modules (no `Math.random`), unit-tested |
| Exhibit UI | `src/exhibits/gNN` | One component per exhibit, lazy-loaded via `next/dynamic`; receives `{ onComplete, previouslyCompleted }` only |
| Museum chrome | `src/components` | Exhibit shell, story scenes, map, passport, UI primitives (`SimLabel`, `SortBoard`, `ChoiceChips`, …) |
| Progress | `src/lib/progress` | Versioned schema, safe storage wrapper, `useSyncExternalStore` store, derived selectors |
| Souvenir | `src/lib/souvenir` | Canvas renderer, download/share helpers |

Design decisions, the full exhibit specification, design system, coverage matrix and acceptance
criteria live in [`docs/`](docs); verification results are in [`docs/DELIVERY_REPORT.md`](docs/DELIVERY_REPORT.md). The original brief is in
[`the-ai-museum/MASTER_PROMPT.md`](the-ai-museum/MASTER_PROMPT.md) and the knowledge base in
[`the-ai-museum/COURSE_KNOWLEDGE.md`](the-ai-museum/COURSE_KNOWLEDGE.md).

## Getting started

Requires Node.js 20.9 or later.

```bash
npm ci
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (static prerender of every route) |
| `npm start` | Serve the production build on port 3000 |
| `npm run typecheck` | TypeScript, strict mode |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm test` | Vitest unit tests: simulations, progress store, content integrity, coverage matrix, colour contrast |
| `npm run test:e2e` | Playwright end-to-end tests, desktop and mobile (run `npm run build` first) |
| `npm run verify` | Typecheck, lint, unit tests and build in one go |

The Playwright config starts `next start` on port 3100 (override with `PORT`). If Playwright
has no browser installed, run `npx playwright install chromium`.

## Deployment

The site is a static Next.js build with no server-side secrets, so it deploys to any Next.js host
(for example Vercel) with the default build command `npm run build`. Set the
`NEXT_PUBLIC_SITE_URL` environment variable to the deployed origin so the sitemap, robots file
and social image use absolute URLs. The creator credit is configured in `src/content/site.ts`.

## Sources

Content is grounded in the Anthropic Academy courses summarised in
`the-ai-museum/COURSE_KNOWLEDGE.md`. Product-specific statements are attributed to the courses
and listed — with a "verify before publication" note for anything version-specific — in
[`docs/SOURCES.md`](docs/SOURCES.md). The site invents no benchmarks, prices or ROI figures;
numbers shown inside exhibits are labelled as illustrative.

## Known limitations

- Product details (tool names, features, limits) reflect the course material at the time of
  writing and may change; they are flagged in `docs/SOURCES.md` and in the course-detail notes
  inside each exhibit's deeper layer.
- Progress lives in one browser's `localStorage`; it does not sync between devices and is
  removed when browser data is cleared.
- The souvenir share button appears only where the Web Share API supports files.
- Simulations are deliberately simplified teaching models, not faithful reproductions of how
  any production model behaves.
