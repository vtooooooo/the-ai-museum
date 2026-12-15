# Architecture

## Stack (installed versions)

Next.js 16 (App Router, static generation) · React 19 · TypeScript 5.9 strict (+ `noUncheckedIndexedAccess`) · Tailwind CSS 4 · Motion 15 (`motion/react`) · Fontsource variable font files loaded through `next/font/local` (self-hosted latin subset, preloaded, size-matched fallbacks; no third-party font requests) · Vitest 5 + Testing Library (unit/integration) · Playwright 1.63 (end-to-end, desktop + mobile).

No backend, database, auth, API keys or AI calls. Every route is prerendered at build time; the only runtime state is the visitor's progress in `localStorage`.

## Directory layout

```
src/
  app/                         routes (server components unless noted)
    layout.tsx                 fonts, metadata, providers, header/footer
    page.tsx                   entrance
    map/page.tsx
    wings/[wing]/page.tsx
    galleries/[gallery]/page.tsx
    galleries/[gallery]/[exhibit]/page.tsx
    galleries/[gallery]/badge/page.tsx
    passport/page.tsx
    about/page.tsx
    not-found.tsx, opengraph-image.tsx, icon.svg, sitemap.ts, robots.ts
  content/                     typed museum content (no React)
    types.ts                   Wing, Gallery (with its goal), Exhibit, ConceptId …
    wings.ts  site.ts  ui.ts  about.ts  sources.ts  timeline.ts
    galleries/gNN-*.ts         one file per moment of the day: scene, badge, four exhibits
    legacy.ts                  first-edition and quiz-edition URLs → new pages (308 redirects)
    index.ts                   lookups and journey links (next exhibit, badge, next gallery)
  sim/
    text.ts                    reading free text (times, numbers, keywords), seeded randomness
    schedule.ts workout.ts wardrobe.ts kitchen.ts cook.ts tasks.ts route.ts maze.ts routine.ts
                               one pure simulation per gallery, unit-tested
  components/
    exhibits/                  gNN.tsx (four activities each), kit.tsx (Ask, Says, Choice, Chip …), TaskApp.tsx, index.tsx (registry, browser-only)
    exhibit/                   ExhibitView (Understand → Experience → Learn → Next), GalleryStart, BadgeView
    chrome/                    header, footer, skip link
    museum/                    StampSeal (badge), Motif, MuseumMap
    entrance/, timeline/       homepage
    ui/                        Button, Disclosure, Feedback, Icon, SimLabel
  lib/
    day/                       state.ts (the visitor's day + selectors with defaults) · store.ts · recap.ts
    progress/                  schema.ts (versioned, validated) · storage.ts (safe localStorage) · store.ts (external store) · hooks.ts · derive.ts
    souvenir/                  canvas renderer + download/share
    a11y/                      live-region announcer, reduced-motion hook
    cn.ts
tests/
  unit/                        sim rules, progress schema/corruption, content integrity, coverage matrix, contrast
  e2e/                         navigation, map, every gallery's four exhibits, passport, souvenir, mobile, keyboard, reduced motion
docs/                          planning & governance documents
```

## Key decisions

1. **Content is data; activities are components.** Every exhibit's words are a typed object: title, optional one-line prompt, `ai` (shows the simulation label), a one- or two-sentence `learn` with the term in `*asterisks*`, optional `deeper` and `courseDetail`, and `concepts`. Its activity is a component (`src/components/exhibits/gNN.tsx`) loaded in the browser only, because it starts from the visitor's saved day.
2. **Simulations are pure.** `src/sim` holds deterministic rules: they read free text with keywords and patterns, ask for clarification when they can't, and never invent data (traffic is unknown until maps are connected; game results are measured). No `Math.random`; the mazes use a seeded generator.
3. **One flow.** `ExhibitView` shows the title and the activity; when the visitor has really done it, the activity calls `onDone`, completion is recorded, and the takeaway, optional "Go deeper" and Next appear. There are no right or wrong answers. Returning to a finished exhibit shows your saved result and its takeaway.
3b. **A connected day.** `src/lib/day` saves each gallery's artifacts under `ai-museum:day` (separate from progress). Later galleries read them through selectors with defaults — free time → workout length; schedule and weather → outfit; workout → breakfast goal; leftover breakfast inventory → groceries → dinner; morning schedule → task app → the bug fix; cooking skill and maze results → tomorrow's routine. Later artifacts are snapshots, updated only when the visitor acts, so changing an earlier choice never silently rewrites a finished activity. Resetting the passport also clears the day.
4. **Badges.** After exhibit 4, Next goes to `/galleries/[gallery]/badge`. The badge is earned only when all four exhibits are complete; the badge page otherwise lists what's left.
5. **Progress store.** `useSyncExternalStore` over a tiny module store. Schema `{ version: 2, visitorName, galleries: {id: {visitedAt}}, exhibits: {id: {visitedAt, completedAt?}} }`. Version 1 data (first edition) is migrated: completions are kept only for galleries whose four exhibits were all complete — so earned stamps become earned badges — and dropped elsewhere, because the redesigned exhibits teach different things; visits and name are kept. On load: parse → validate shape → drop unknown IDs → fall back to a fresh state on any failure. If `localStorage` throws (private mode, quota, disabled), progress continues in memory and the passport shows a notice. Server snapshot is the empty state, so prerendered HTML never depends on storage.
6. **Badges are derived**, never stored: a gallery is complete when its four exhibits have `completedAt`.
7. **URLs.** `/galleries/wake-up/good-morning` — slugs from content; `generateStaticParams` + `dynamicParams = false`. Back/forward work because every view state that matters is a route.
8. **Theming.** Gallery root sets `--accent`/`--accent-soft`; Tailwind utilities `text-accent`, `bg-accent-soft`, `border-accent` read them.
9. **Souvenir.** Drawn on a `<canvas>` (1200×630) with the badges re-rendered as vector paths; exported via `toBlob` → download link; `navigator.share({ files })` when `canShare` allows.
10. **Accessibility.** Every activity uses buttons, switches, selects and text fields (no drag). The maze takes arrow keys or move buttons. Simulated replies are polite live regions; step-by-step reveals appear at once under reduced motion.

## Testing strategy

- **Unit (Vitest):** every simulation (free-text parsing and clarification, schedule conflicts, workout fitting, wardrobe-only outfits, kitchen inventory and the agent loop, cooking skill loading, the task app's bug and regression check, routing, maze solvability, routine boundaries), progress schema (valid, corrupted, v1 migration, unknown IDs, storage throwing), content integrity and copy limits (40 exhibits, 4 per gallery, one-sentence scenes and prompts, ≤2-sentence takeaways, no old storyline names, no answer keys or scores), legacy redirects, coverage matrix, colour contrast.
- **E2E (Playwright, production build):** every exhibit on a fresh visit; the whole day — all 40 activities through Next buttons, carried-forward data, ten badges, the personal finale, passport and reload; a badge only after all four; clarification for unsupported text; the task app's bug, fix and check; boundaries changing tomorrow's routine; measured maze results; map, timeline, footer, redirects, 404s; passport name, souvenir download, reset, corrupted and blocked storage; keyboard-only exhibits and maze, reduced motion, accessible names; phone layouts and touch.

## Deployment

`npm run build` produces a fully static Next.js app; deploy to Vercel with zero configuration (`next start` for any Node host).
