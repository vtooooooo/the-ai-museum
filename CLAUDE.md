# The AI Museum — project instructions

Interactive digital museum (Next.js 16 App Router, React 19, TS strict, Tailwind 4, Motion). Spec: `the-ai-museum/MASTER_PROMPT.md`; knowledge: `the-ai-museum/COURSE_KNOWLEDGE.md`; decisions: `docs/`.

## Commands
- `npm run dev` · `npm run build` · `npm start`
- `npm run typecheck` · `npm run lint` · `npm test` (Vitest) · `npm run test:e2e` (Playwright; needs `npm run build` first)

## Rules
- Content lives in `src/content` (exhibit titles, takeaways and concepts are data: `galleries/gNN-*.ts`; shared UI words in `ui.ts`). Simulations live in `src/sim` (pure, deterministic, unit-tested). Each exhibit's activity is a component in `src/components/exhibits/gNN.tsx`, registered in `exhibits/index.tsx`; the shared flow is `src/components/exhibit/ExhibitView.tsx`. Never hardcode museum copy inside shared components.
- The visitor's day (schedule, workout, wardrobe, kitchen, task app, …) is saved by `src/lib/day` under `ai-museum:day`, separate from progress. Exhibits read earlier galleries through its selectors, which fall back to defaults, so any exhibit works on a fresh visit.
- Exhibits are experiences, not quizzes: no answer keys or scores. An exhibit calls `onDone` only after the visitor has really done its activity; only `ExhibitView` records progress.
- Storyline: one ordinary day, second person, no named characters. Keep copy minimal (`tests/unit/content.test.ts` enforces limits).
- Every AI-like output must sit under a `SimLabel`; fictional data and illustrative numbers must be labelled. No live AI calls, no fake chatbot, no "certified" language.
- Product-specific claims must be attributed to the course and listed in `docs/SOURCES.md`.
- Use design tokens (`text-accent`, `bg-ink-900`, …), never raw hex in components.
- Every interaction needs a keyboard/touch path; drag-and-drop is only an enhancement.
- No `Math.random` in simulations. No `.skip`/`.only` in tests. Don't weaken assertions.
- When adding a concept, update `docs/CONTENT_COVERAGE.md`; `tests/unit/coverage.test.ts` enforces it.
