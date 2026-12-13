# Implementation Plan & Checklist

Status legend: [x] done and verified · [~] in progress · [ ] not started. Updated as work lands.

## Milestone 1 — Discovery & planning
- [x] Inspect repository (empty apart from README + brief; no existing stack to preserve)
- [x] Read MASTER_PROMPT.md and COURSE_KNOWLEDGE.md in full
- [x] PRODUCT_SPEC, CONTENT_COVERAGE, DESIGN_SYSTEM, ARCHITECTURE, IMPLEMENTATION_PLAN, ACCEPTANCE_CRITERIA, SOURCES, CLAUDE.md
- Blockers identified: none that require a human. Constraints: no web access to Anthropic docs from the build container → product-specific claims flagged in SOURCES.md rather than verified; creator name unknown → configurable in `src/content/site.ts`.

## Milestone 2 — Foundation
- [x] Next.js/Tailwind/TS config, fonts, design tokens
- [x] Content types + all ten gallery content files + wings/characters/sources
- [x] Progress store (versioned schema, safe storage, derived stamps) + unit tests
- [x] Chrome: header, breadcrumbs, skip link, footer
- [x] Entrance, museum map, wing view, gallery framework, exhibit shell
- [x] Interaction primitives (ChoiceChips, SortBoard, Slider, Toggle, Meter, Feedback, SimLabel, Disclosure, CodeBlock)

## Milestone 3 — Vertical slice (Gallery 01)
- [x] g01-e1 Prediction Machine
- [x] g01-e2 Confidence Trap
- [x] g01-e3 Memory Chamber
- [x] g01-e4 Two Kinds of Intelligence
- [x] Gallery 01 journey validated in browser (desktop + mobile), e2e spec green

## Milestone 4 — Expansion (G02–G10)
Parallelised by gallery ownership (one owner per `src/sim/gNN`, `src/exhibits/gNN`, `src/content/galleries/gNN-*`, `tests/*/gNN*`). Shared files (`components/`, `lib/`, `registry.ts`, `types.ts`) are edited only by the integrator.
- [x] G02 · [x] G03 · [x] G04 · [x] G05 · [x] G06 · [x] G07 · [x] G08 · [x] G09 · [x] G10
  (each with sim unit tests and an e2e spec that completes every exhibit through the UI after checking a wrong path)

## Milestone 5 — Completion
- [x] Passport (stamps, checklist, name, reset with confirmation)
- [x] Souvenir PNG download + Web Share (share appears only where files can be shared)
- [x] About & attribution
- [x] Metadata, OG image, sitemap, robots, 404
- [x] Mobile refinements (every room checked for horizontal overflow; header fits 320px), accessibility pass, performance pass

## Milestone 6 — Verification
- [x] Unit suite green · [x] E2E suite green (desktop + mobile) · [x] Screenshots reviewed (all 40 exhibits, desktop) · [x] Lighthouse measured (see delivery report)

## Milestone 7 — Deployment prep
- [x] Production build · [x] README · [x] Known limitations documented
- [ ] Verify flagged product claims in `SOURCES.md` against current official documentation (needs web access; human task)
- [ ] Set creator name and `NEXT_PUBLIC_SITE_URL` before public launch
