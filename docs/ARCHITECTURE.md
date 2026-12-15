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
    types.ts                   Wing, Gallery, Exhibit, Activity (8 kinds), ConceptId …
    wings.ts  site.ts  ui.ts  about.ts  sources.ts  timeline.ts
    galleries/gNN-*.ts         one file per moment of the day: scene, badge, four exhibits
    legacy.ts                  first-edition URLs → new pages (308 redirects)
    index.ts                   lookups and journey links (next exhibit, badge, next gallery)
  sim/
    activities.ts              pure rules for every activity kind, unit-tested
  components/
    activity/Activity.tsx      one renderer for all activity kinds
    exhibit/                   ExhibitView (Understand → Experience → Learn → Next), GalleryStart, BadgeView
    chrome/                    header, footer, skip link
    museum/                    StampSeal (badge), Motif, MuseumMap
    entrance/, timeline/       homepage
    ui/                        Button, Disclosure, Feedback, Icon, SimLabel
  lib/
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

1. **Content is data.** Every exhibit is a typed object: title, optional one-line prompt, an `activity` (choose, pickMany, order, sort, match, spot, scale, steps), a one- or two-sentence `learn` with the term in `*asterisks*`, optional `deeper` and `courseDetail`, and `concepts`. Adding an exhibit needs no new component.
2. **Rules are pure.** Checking an answer (`src/sim/activities.ts`) is deterministic and unit-tested. No `Math.random`.
3. **One flow.** `ExhibitView` shows the title and the activity; once the visitor acts it records completion, then reveals the takeaway, optional "Go deeper", Next and Try again. Any outcome completes the exhibit — learning from mistakes counts.
4. **Badges.** After exhibit 4, Next goes to `/galleries/[gallery]/badge`. The badge is earned only when all four exhibits are complete; the badge page otherwise lists what's left.
5. **Progress store.** `useSyncExternalStore` over a tiny module store. Schema `{ version: 2, visitorName, galleries: {id: {visitedAt}}, exhibits: {id: {visitedAt, completedAt?}} }`. Version 1 data (first edition) is migrated: completions are kept only for galleries whose four exhibits were all complete — so earned stamps become earned badges — and dropped elsewhere, because the redesigned exhibits teach different things; visits and name are kept. On load: parse → validate shape → drop unknown IDs → fall back to a fresh state on any failure. If `localStorage` throws (private mode, quota, disabled), progress continues in memory and the passport shows a notice. Server snapshot is the empty state, so prerendered HTML never depends on storage.
6. **Badges are derived**, never stored: a gallery is complete when its four exhibits have `completedAt`.
7. **URLs.** `/galleries/wake-up/guess-the-missing-word` — slugs from content; `generateStaticParams` + `dynamicParams = false`. Back/forward work because every view state that matters is a route.
8. **Theming.** Gallery root sets `--accent`/`--accent-soft`; Tailwind utilities `text-accent`, `bg-accent-soft`, `border-accent` read them.
9. **Souvenir.** Drawn on a `<canvas>` (1200×630) with the badges re-rendered as vector paths; exported via `toBlob` → download link; `navigator.share({ files })` when `canShare` allows.
10. **Accessibility.** Every activity is buttons (no drag): radio-pill groups for sorting, up/down buttons for ordering, tap-left-then-right for matching. `Feedback` is a polite live region; `useReducedMotion` from Motion plus CSS media query.

## Testing strategy

- **Unit (Vitest):** activity rules, progress schema (valid, corrupted, v1 migration, unknown IDs, storage throwing), content integrity and copy limits (40 exhibits, 4 per gallery, one-sentence scenes and prompts, ≤2-sentence takeaways, no old storyline names, every activity kind used), legacy redirects, coverage matrix, colour contrast.
- **E2E (Playwright, production build):** the whole day — all 40 exhibits through Next buttons, ten badges, finale, passport and reload; a badge only after exactly four; out-of-order visits; map, timeline, footer, redirects, 404s; passport name, souvenir download, reset, corrupted and blocked storage; keyboard-only sorting, reduced motion, accessible names; phone layouts and touch.

## Deployment

`npm run build` produces a fully static Next.js app; deploy to Vercel with zero configuration (`next start` for any Node host).
