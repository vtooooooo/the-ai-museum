# Acceptance Criteria

Each criterion from MASTER_PROMPT §22 with the evidence that proves it. "Evidence" must be an automated test or a recorded manual inspection — not a code reading.

| # | Criterion | Evidence |
| --- | --- | --- |
| 1 | All five wings accessible | e2e `navigation.spec`: each `/wings/*` renders and links to both galleries; map links every wing |
| 2 | All ten galleries implemented | e2e gallery specs visit all ten; unit `content.test` checks metadata completeness |
| 3 | All forty exhibits function meaningfully | e2e `gNN.spec` completes each exhibit through UI interactions and asserts the consequence + completion |
| 4 | All major concepts mapped | unit `coverage.test`: every concept ID in CONTENT_COVERAGE.md referenced by ≥1 exhibit's `sourceConcepts` |
| 5 | Original narrative & distinct identity per gallery | content test: each gallery has unique motif, accent, story lines; screenshots reviewed |
| 6 | Understandable without prerequisites | every exhibit has an objective written in plain language; jargon only in Revelation/Deeper (content review) |
| 7 | Meaningful consequences | sim unit tests assert state transitions & feedback for correct and incorrect actions |
| 8 | Progressive terminology | Deeper layer collapsed by default (e2e checks `aria-expanded=false`) |
| 9 | No placeholder exhibits | registry test: all 40 IDs resolve to a component; e2e loads each exhibit page |
| 10 | Passport persists and reflects progress | e2e `passport.spec`: complete exhibits → reload → stamps/ticks persist; corrupted storage recovers |
| 11 | Souvenir downloadable | e2e: download event yields a PNG with valid signature and expected size |
| 12 | Desktop & mobile navigation | e2e mobile project (Pixel 7) runs navigation + an exhibit |
| 13 | Core accessibility | keyboard-only exhibit completion e2e, skip link, focus visibility, contrast unit test, Lighthouse a11y score |
| 14 | No API keys / auth | no env vars required; build + e2e run with none |
| 15 | Simulations distinguished | every exhibit page shows a `SimLabel`; e2e asserts its presence on all 40 |
| 16 | Production build succeeds | `npm run build` output recorded |
| 17 | Tests pass without weakened assertions | full suite output recorded; no `.skip`/`.only` (grep check) |
| 18 | Source attribution accurate | `/about` + docs/SOURCES.md reviewed |
| 19 | Deployment documentation complete | README sections present |
| 20 | Known limitations documented | README "Known limitations" |
