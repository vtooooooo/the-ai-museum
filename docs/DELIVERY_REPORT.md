# Delivery Report

Status of The AI Museum against `the-ai-museum/MASTER_PROMPT.md`, separating what was verified
in this build environment from what was not.

## What was built

- **Museum shell**: entrance with door transition, interactive SVG map with named, keyboard-reachable rooms,
  five wing pages, ten gallery pages following the prescribed arc (arrival → story → discovery →
  interaction → consequence → revelation → deeper layer → reflection → souvenir → exploration),
  exhibit shell with objective, labelled simulation stage, completion banner, revelation that
  unlocks on completion (or on request), deeper layer, takeaway, reflection and onward navigation.
- **All 40 exhibits** across ten galleries, each with its own mechanic, deterministic simulation
  rules in `src/sim/gNN`, keyboard/touch path, feedback on wrong paths, and completion criteria.
- **Story**: Maya, Alex, Sarah and Atlas at Nova Industries; Atlas grows in capability gallery by
  gallery and is never presented as conscious, human or infallible.
- **Explorer Passport**: ten stamps, overall progress, optional name, resume, reset with
  confirmation, versioned self-repairing `localStorage`, graceful no-storage mode.
- **Souvenir**: 1200×630 PNG journey card / completion souvenir with the disclaimer "Not an
  official Anthropic credential or certification". Web Share where supported.
- **About & attribution**, 404 page, metadata, OG image, sitemap, robots.
- **Docs**: product spec, content coverage matrix, design system, architecture, acceptance
  criteria, sources (with verify-before-publication list), implementation plan, README.

## Verified here

| Check | Result |
| --- | --- |
| `npm run typecheck` | Clean (TypeScript strict + `noUncheckedIndexedAccess`) |
| `npm run lint` | Clean |
| `npm test` (Vitest) | **206 / 206 passed**, 14 files: all ten galleries' simulations, progress store (incl. corrupted and unavailable storage), content integrity (no drafts), coverage matrix (every concept taught), WCAG AA colour contrast of the token palette |
| `npm run build` | Succeeds; 65 static pages |
| `npm run test:e2e` (Playwright, Chromium) | **84 / 84 passed** — desktop 1440×900 and mobile (Pixel 7) |
| E2E coverage | Every one of the 40 exhibits completed through the real UI after a wrong path is shown not to complete; navigation, map states, deep links, back/forward, 404s; story skip/replay; resume; passport stamps, name, reset confirmation, corrupted and blocked storage; PNG download (signature and 1200×630 dimensions checked); skip link; keyboard-only exhibit completion; reduced motion; accessible names on every control; touch completion; no horizontal scroll on all 50 gallery/exhibit pages on a phone; header fits 320px |
| Visual review | Screenshots of entrance, map, passport, souvenir, About and all 40 exhibit stages reviewed; issues found were fixed (map label overlap, souvenir crowding, header wrap, cramped mobile layouts reported by gallery builders) |
| Console | No console errors on any gallery or exhibit page during the screenshot crawl |
| Lighthouse 12 (local production build) | See table below |

### Lighthouse (local `next start`, Lighthouse 12, default throttling)

| Page | Mobile perf | Desktop perf | Accessibility | Best practices | SEO | Mobile LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Entrance `/` | 93 | 100 | 100 | 100 | 100 | 3.1 s | 0 |
| Map | 91 | 100 | 100 | 100 | 100 | 3.2 s | 0 |
| Gallery 01 | 92 | 100 | 100 | 100 | 100 | 3.2 s | 0 |
| Exhibit g03-e2 Choose Your Engine | 92 | 100 | 100 | 100 | 100 | 3.2 s | 0 |
| Exhibit g09-e3 Prove the Value | 88 | 100 | 100 | 100 | 100 | 3.2 s | 0 |
| Passport | 92 | 100 | 100 | 100 | 100 | 3.2 s | 0 |
| About | 94 | 100 | 100* | 100 | 100 | 3.0 s | 0 |

\* About measured 96 in the full run (a link list relied on colour alone); fixed with a permanent
underline and re-measured at 100 (desktop accessibility audit). Desktop LCP is 0.6–0.7 s on every page.
Mobile LCP is the main remaining gap (Google's "good" threshold is 2.5 s): most of it is render
delay under 4× CPU throttling, not network or fonts (fonts are preloaded and arrive in ~50 ms).

Mobile figures use Lighthouse's simulated slow 4G and 4× CPU slowdown against a local server;
real-world numbers on a CDN will differ.

## Not verified / needs a human

- **Product-specific claims** (model names, permission modes, slash commands, hook events, skill
  priority, MCP SDK names, pilot guidance…) come from the course summaries and could not be
  checked against live documentation from this environment. They are attributed to the course in
  the UI and listed in `docs/SOURCES.md` — verify before public launch.
- **Browsers other than Chromium** (Safari, Firefox) and **real screen readers** (VoiceOver,
  NVDA) were not tested; automated accessible-name and contrast checks are not a substitute.
- **Web Share** with files was not exercised (headless Chromium doesn't support it); the button
  is hidden where unsupported.
- **Deployment** to a public host was not performed (not authorised). Set `NEXT_PUBLIC_SITE_URL`
  and the creator credit in `src/content/site.ts` first.
- **Content review** by a subject-matter expert: the teaching content follows
  `COURSE_KNOWLEDGE.md` but has not been reviewed by a person.

## Known limitations

- Fonts are self-hosted for the latin subset only; characters outside it fall back to system
  fonts.
- Progress is per browser and does not sync across devices.
- Simulations are deliberately simplified teaching models; all numbers are illustrative and
  labelled as such.

## UI/UX refinement (December 2026)

"Minimal outside, immersive inside." Homepage reduced to entrance → The Evolution of Intelligence
(sourced, keyboard-navigable timeline) → Begin your journey → minimal footer. Map directory and
passport exhibit log removed (exhibit tracking unchanged). About rewritten as "Behind the Museum"
with collapsible sources. Galleries open with a short scene that introduces characters only where
they matter; exhibits show one stage at a time with a 01–04 selector, progressive never-locked
parts, discovery after interaction and previous/next. All 40 exhibits keep their simulations,
completion rules, reset and passport integration; no routes or storage keys changed.

Verified after the refinement: typecheck and lint clean; 206/206 unit tests; 92/92 Playwright
tests (desktop 1440×900 and mobile Pixel 7); production build; Lighthouse (mobile emulation) on
home / an exhibit / About — accessibility, best practices and SEO 100, performance 93–97.

## Experience redesign — A Day in Your Life (December 2026)

Replaces the Nova Industries storyline with one ordinary day told in the second person: ten
moments from Wake Up (6:00 AM) to Get Ready to Sleep (10:30 PM), five wings, forty exhibits, ten
badges. Every exhibit is data (`src/content/galleries`) rendered by one activity component in
eight interaction kinds, and follows Understand → Experience → Learn → Next. Any answer completes
an exhibit; the badge comes only after all four. The old per-exhibit components and simulations
were removed. Sections earlier in this report describe the first edition.

**Visitor progress.** Storage schema v1 → v2. A gallery whose four exhibits were all complete
keeps its completion (the stamp becomes the badge). Partial completions are dropped because the
new exhibits teach different things; visits and the visitor's name are kept. First-edition URLs
redirect (308) to the exhibit or gallery in the same position.

Verified: typecheck and lint clean; 58/58 unit tests (activity rules, v1 migration, content
integrity and copy limits, coverage matrix — every course concept is taught by at least one
exhibit, contrast); production build (75 static pages); 53/53 Playwright tests on desktop and
mobile, including the whole day through Next buttons (40 exhibits, ten badges, finale, passport
10/10, reload) with no console errors. All 40 exhibits were screenshotted before and after
interaction, plus home, map, gallery, badge, passport, About and wing pages on desktop and phone.

Not verified: real usability testing with children or adults (the "can a 10-year-old do this"
checks are design judgements); Safari, Firefox and real screen readers; Lighthouse was not
re-run after this redesign.

## Connected experiential redesign (December 2026)

The quiz-style exhibits were replaced by 40 activities that each do something real inside one
connected day. Nothing above about earlier editions is current where it conflicts with this section.

- **Exhibits:** all 40 approved exhibits are implemented as components in `src/components/exhibits`.
  There are no answer keys or scores; an exhibit completes when its activity has really been done.
- **Working parts:** a conversation bar that reads free text with keyword rules and asks when it can't
  understand. Plus: an editable morning schedule, a workout planner, a wardrobe and SVG mannequin, a
  kitchen inventory that changes, a cooking timer, a task app with a real refresh bug, permission
  switches and a regression check, a route map, a seeded maze that measures time and moves, and
  tomorrow's routine built from your boundaries.
- **Connections:** each gallery saves its result under `ai-museum:day`. Later galleries read it, with
  defaults when visited out of order. The finale shows a recap of the visitor's actual day.
- **Progress:** the progress schema is unchanged (v2). Badges already earned stay earned.
  Completions from the quiz edition stay recorded against the same exhibit IDs. Old quiz links
  redirect to the exhibit in the same position.

**Verified here:**
- **Code checks:** typecheck and lint are clean.
- **Unit tests:** 75 / 75 passed, covering every simulation, content rules and legacy redirects.
- **Build:** the production build succeeds (75 pages).
- **Browser tests:** 98 / 98 passed (Playwright, desktop and Pixel 7). They cover:
  - every exhibit on a fresh visit;
  - the whole day through Next buttons, with the carried-forward data checked;
  - a badge only after all four exhibits;
  - unsupported text getting a clarifying question;
  - the task app's bug, fix and check;
  - boundaries changing tomorrow's routine;
  - keyboard play;
  - no horizontal scrolling on any page.
- **Visual check:** screenshots of every exhibit before and after its activity, and of the finale.
  Busy exhibits were also checked on a phone.

**Not verified:**
- No testing with real visitors.
- No Safari, Firefox or real screen readers.
- Lighthouse was not re-run.
