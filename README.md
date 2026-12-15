# The AI Museum

*From artificial intelligence to human possibility.*

An independent, interactive digital museum about AI and Claude. You live one ordinary day — from
waking up at 6:00 AM to getting ready to sleep at 10:30 PM — and each moment of the day becomes a
gallery: ten moments, forty small hands-on discoveries, ten badges.

> **Independent project.** The AI Museum is an educational exhibition inspired by Anthropic
> Academy courses. It is **not** affiliated with, endorsed by or an official product of Anthropic.
> The passport souvenir is a keepsake, **not** a credential or certification. Every AI-like output
> is a labelled, deterministic illustration — the site makes no live AI calls.

## Features

- **A Day in Your Life**: five wings, ten galleries in the order of the day (Wake Up, Work Out,
  Get Ready, Eat Breakfast, Start Work, Fix a Problem, Travel Back Home, Cook Dinner, Play a Game,
  Get Ready to Sleep). You are the only character; the copy speaks to you directly.
- **Forty simple exhibits**, each with one idea and one interaction: Understand → Experience →
  Learn → Next. Eight interaction kinds (choose, pick several, put in order, sort, match, spot the
  mistake, pick a point on a scale, step through rounds). The takeaway appears only after you act,
  in one or two sentences with the term last; an optional "Go deeper" adds detail where it matters.
- **Badges**: finishing all four exhibits of a gallery earns its badge — perfect answers are not
  required. Badges are the passport's stamps; the last one opens a short finale.
- **Museum map** of the day (an SVG floor plan with a dotted route through ten timed rooms; each
  room is a keyboard-reachable link). Nothing is locked; every room is reachable directly by URL.
- **Passport**: ten badges, overall progress, optional name, resume, reset with confirmation.
  Stored only in `localStorage` (versioned, validated, self-repairing); works without saving
  when storage is blocked.
- **Downloadable souvenir**: a 1200×630 PNG rendered client-side on a canvas.
- **Accessible by design**: WCAG 2.2 AA contrast (unit-tested), keyboard and touch paths for
  every interaction, skip link, live regions, reduced-motion support, no horizontal scroll.
- **Static and private**: no backend, accounts, analytics, cookies or API keys.

## Architecture

| Layer | Location | Notes |
| --- | --- | --- |
| Routes | `src/app` | Next.js 16 App Router, fully static. `/galleries/[gallery]`, `/galleries/[gallery]/[exhibit]`, `/galleries/[gallery]/badge`; first-edition URLs redirect (`src/content/legacy.ts`) |
| Content | `src/content` | Wings, galleries and every exhibit as typed data (`galleries/gNN-*.ts`); shared UI words in `ui.ts` |
| Simulations | `src/sim` | Pure, deterministic rules: schedule, workout, wardrobe, kitchen and agent loop, cooking skill, task app and its bug, routes, maze, tomorrow's routine. Free text is read with keyword rules; anything else gets a clarifying question |
| Your day | `src/lib/day` | What you did in each gallery (saved in `localStorage`), read by later galleries |
| Exhibit UI | `src/components/exhibits`, `src/components/exhibit` | One component per exhibit (task app, wardrobe and mannequin, fridge, route map, maze …); the exhibit view handles the Understand → Experience → Learn → Next flow |
| Museum chrome | `src/components` | Map, passport, badge seal, entrance, timeline, UI primitives (`SimLabel`, `Disclosure`, …) |
| Progress | `src/lib/progress` | Versioned schema (v2, with a v1 migration), safe storage wrapper, `useSyncExternalStore` store |
| Souvenir | `src/lib/souvenir` | Canvas renderer, download/share helpers |

Design decisions, the coverage matrix and sources live in [`docs/`](docs); verification results
are in [`docs/DELIVERY_REPORT.md`](docs/DELIVERY_REPORT.md). The original brief is in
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
| `npm test` | Vitest unit tests: simulations, progress store and migration, content integrity and copy limits, coverage matrix, colour contrast |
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
  inside an exhibit's “Go deeper” section.
- Progress lives in one browser's `localStorage`; it does not sync between devices and is
  removed when browser data is cleared.
- The souvenir share button appears only where the Web Share API supports files.
- Simulations are deliberately simplified teaching models, not faithful reproductions of how
  any production model behaves.
