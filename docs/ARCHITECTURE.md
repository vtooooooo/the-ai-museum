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
    passport/page.tsx
    about/page.tsx
    not-found.tsx, opengraph-image.tsx, icon.svg, sitemap.ts, robots.ts
  content/                     typed museum content (no React)
    types.ts                   Wing, Gallery, ExhibitMeta, Character, ConceptId …
    wings.ts  characters.ts  site.ts  sources.ts
    galleries/gNN-*.ts         one file per gallery: narrative + exhibit metadata
    index.ts                   lookups: getGallery, getExhibit, allExhibits …
  sim/                         pure simulation rules + scenario data (no React)
    gNN/<exhibit>.ts           deterministic functions, unit-tested
  exhibits/                    client components, one per exhibit
    gNN/<Exhibit>.tsx
    gNN/index.ts               { "gNN-e1": dynamic(() => import("./X")), … }
    registry.ts                merges the ten gallery registries
  components/
    chrome/                    header, footer, breadcrumbs, skip link
    museum/                    GalleryHero, Encounter, ExhibitPath, ExhibitNav, ExhibitShell, StampSeal, AtlasOrb, CharacterGlyph, Motif, MuseumMap
    ui/                        interaction primitives (ChoiceChips, SortBoard, Slider, Toggle, Meter, Feedback, SimLabel, Disclosure, CodeBlock, Button)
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

1. **Content is data.** Galleries, exhibits, narrative, revelations and source-concept references live in `src/content`. Pages and the map are generated from it; adding an exhibit means adding metadata + a component + a registry line.
2. **Simulation rules are pure.** Each exhibit's rules (scoring, state transitions, formulas) live in `src/sim/gNN/*.ts` as deterministic functions with their scenario data. Components only render state and call these functions. No `Math.random` in any simulation.
3. **Code splitting per exhibit.** `exhibits/gNN/index.ts` uses `next/dynamic` so an exhibit's code downloads only on its own page. The entrance imports no exhibit code.
4. **Exhibit contract.**
   ```ts
   export interface ExhibitProps {
     /** Call once the exhibit's completion criteria are met (idempotent). */
     onComplete: () => void;
     /** Whether the visitor has completed this exhibit before (replay). */
     previouslyCompleted: boolean;
   }
   ```
   `ExhibitShell` renders objective, simulation label, stage, revelation (locked until `onComplete`, with "Show the explanation now"), deeper layer, reflection, reset (remounts the stage via `key`) and next links. Exhibits never write progress directly.
5. **Progress store.** `useSyncExternalStore` over a tiny module store. Schema `{ version: 1, visitorName, galleries: {id: {visitedAt}}, exhibits: {id: {visitedAt, completedAt?}}, storySeen }`. On load: parse → validate shape → drop unknown IDs → fall back to a fresh state on any failure. If `localStorage` throws (private mode, quota, disabled), progress continues in memory and the passport shows a notice. Server snapshot is the empty state, so prerendered HTML never depends on storage.
6. **Stamps are derived**, never stored: a gallery is complete when its four exhibits have `completedAt`.
7. **URLs.** `/galleries/hall-of-intelligence/prediction-machine` — slugs from content; `generateStaticParams` + `dynamicParams = false`. Back/forward work because every view state that matters is a route.
8. **Theming.** Gallery root sets `--accent`/`--accent-soft`; Tailwind utilities `text-accent`, `bg-accent-soft`, `border-accent` read them.
9. **Souvenir.** Drawn on a `<canvas>` (1200×630) with the passport stamps re-rendered as vector paths; exported via `toBlob` → download link; `navigator.share({ files })` when `canShare` allows.
10. **Accessibility utilities.** `Feedback` is a polite live region; `SortBoard` offers select-then-place for keyboard/touch with drag as an extra; `useReducedMotion` from Motion plus CSS media query.

## Testing strategy

- **Unit (Vitest):** every `src/sim` module (state transitions, scoring, formula edge cases), progress schema (valid, corrupted JSON, wrong version, unknown IDs, storage throwing), derived stamps, content integrity (40 exhibits, unique IDs/slugs, 4 per gallery, every concept in CONTENT_COVERAGE.md referenced, `next` links valid), colour contrast of tokens.
- **E2E (Playwright, production build):** entrance → map → gallery → exhibit; direct links; back/forward; each of the 40 exhibits completed through real UI interactions; reset/replay; stamps after gallery completion; persistence after reload; corrupted storage recovery; passport name + souvenir download (PNG bytes checked); reset-with-confirmation; keyboard-only completion of a sort exhibit; reduced-motion; mobile viewport navigation and an exhibit on touch.

## Deployment

`npm run build` produces a fully static Next.js app; deploy to Vercel with zero configuration (`next start` for any Node host).
