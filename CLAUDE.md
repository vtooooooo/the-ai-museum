# The AI Museum — project instructions

Interactive digital museum (Next.js 16 App Router, React 19, TS strict, Tailwind 4, Motion). Spec: `the-ai-museum/MASTER_PROMPT.md`; knowledge: `the-ai-museum/COURSE_KNOWLEDGE.md`; decisions: `docs/`.

## Commands
- `npm run dev` · `npm run build` · `npm start`
- `npm run typecheck` · `npm run lint` · `npm test` (Vitest) · `npm run test:e2e` (Playwright; needs `npm run build` first)

## Rules
- Content lives in `src/content` (exhibits are data: `galleries/gNN-*.ts`; shared UI words in `ui.ts`), activity rules in `src/sim/activities.ts` (pure, deterministic, unit-tested), exhibit UI in `src/components/activity` and `src/components/exhibit`. Never hardcode museum copy inside shared components.
- Activities report an outcome through `onDone`; only `ExhibitView` records progress.
- Storyline: one ordinary day, second person, no named characters. Keep copy minimal (`tests/unit/content.test.ts` enforces limits).
- Every AI-like output must sit under a `SimLabel`; fictional data and illustrative numbers must be labelled. No live AI calls, no fake chatbot, no "certified" language.
- Product-specific claims must be attributed to the course and listed in `docs/SOURCES.md`.
- Use design tokens (`text-accent`, `bg-ink-900`, …), never raw hex in components.
- Every interaction needs a keyboard/touch path; drag-and-drop is only an enhancement.
- No `Math.random` in simulations. No `.skip`/`.only` in tests. Don't weaken assertions.
- When adding a concept, update `docs/CONTENT_COVERAGE.md`; `tests/unit/coverage.test.ts` enforces it.
