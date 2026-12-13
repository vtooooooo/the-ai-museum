# Implementation Plan & Checklist

Status legend: [x] done and verified · [~] in progress · [ ] not started. Updated as work lands.

## Milestone 1 — Discovery & planning
- [x] Inspect repository (empty apart from README + brief; no existing stack to preserve)
- [x] Read MASTER_PROMPT.md and COURSE_KNOWLEDGE.md in full
- [x] PRODUCT_SPEC, CONTENT_COVERAGE, DESIGN_SYSTEM, ARCHITECTURE, IMPLEMENTATION_PLAN, ACCEPTANCE_CRITERIA, SOURCES, CLAUDE.md
- Blockers identified: none that require a human. Constraints: no web access to Anthropic docs from the build container → product-specific claims flagged in SOURCES.md rather than verified; creator name unknown → configurable in `src/content/site.ts`.

## Milestone 2 — Foundation
- [ ] Next.js/Tailwind/TS config, fonts, design tokens
- [ ] Content types + all ten gallery content files + wings/characters/sources
- [ ] Progress store (versioned schema, safe storage, derived stamps) + unit tests
- [ ] Chrome: header, breadcrumbs, skip link, footer
- [ ] Entrance, museum map, wing view, gallery framework, exhibit shell
- [ ] Interaction primitives (ChoiceChips, SortBoard, Slider, Toggle, Meter, Feedback, SimLabel, Disclosure, CodeBlock)

## Milestone 3 — Vertical slice (Gallery 01)
- [ ] g01-e1 Prediction Machine
- [ ] g01-e2 Confidence Trap
- [ ] g01-e3 Memory Chamber
- [ ] g01-e4 Two Kinds of Intelligence
- [ ] Gallery 01 journey validated in browser (desktop + mobile), e2e spec green

## Milestone 4 — Expansion (G02–G10)
Parallelised by gallery ownership (one owner per `src/sim/gNN`, `src/exhibits/gNN`, `src/content/galleries/gNN-*`, `tests/*/gNN*`). Shared files (`components/`, `lib/`, `registry.ts`, `types.ts`) are edited only by the integrator.
- [ ] G02 · [ ] G03 · [ ] G04 · [ ] G05 · [ ] G06 · [ ] G07 · [ ] G08 · [ ] G09 · [ ] G10

## Milestone 5 — Completion
- [ ] Passport (stamps, checklist, name, reset with confirmation)
- [ ] Souvenir PNG download + Web Share
- [ ] About & attribution
- [ ] Metadata, OG image, sitemap, robots, 404
- [ ] Mobile refinements, accessibility pass, performance pass

## Milestone 6 — Verification
- [ ] Unit suite green · [ ] E2E suite green (desktop + mobile) · [ ] Screenshots reviewed · [ ] Lighthouse measured

## Milestone 7 — Deployment prep
- [ ] Production build · [ ] README · [ ] Known limitations documented
