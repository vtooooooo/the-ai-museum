# Design System

The look: a contemporary museum at night. Charcoal walls, ivory wall-text, restrained brass, and one coloured light per wing. Editorial serif for exhibition titles; a quiet sans for instructions; a mono face only for technical artefacts (requests, file names, commands).

Tokens live in `src/app/globals.css` (`@theme` block, Tailwind v4). Components must use tokens, never raw hex.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `ink-950` | `#0E0D0C` | page background |
| `ink-900` | `#151311` | raised surfaces (exhibit stage) |
| `ink-850` | `#1C1916` | panels |
| `ink-800` | `#25221E` | inputs, chips |
| `ink-700` | `#34302A` | hairlines on panels |
| `line` | `#3B362F` | borders |
| `ivory` | `#F4EEE3` | primary text (≈17:1 on ink-950) |
| `ivory-dim` | `#CFC6B6` | secondary text (≈12:1) |
| `ivory-mute` | `#A69D8E` | captions, labels (≈7:1) |
| `brass` | `#CBAA6F` | museum chrome: rules, numerals, focus ring |

Wing and gallery accents (all ≥ 4.5:1 against `ink-950` for text use; verified by `tests/unit/contrast.test.ts`):

| Wing | Token | Gallery A | Gallery B |
| --- | --- | --- | --- |
| I Discovery | copper / terracotta | G01 `#E0915F` copper | G02 `#D8775A` terracotta |
| II Technology | deep blue | G03 `#6F96F0` engine blue | G04 `#7DB2F5` lab blue |
| III Engineering | teal / emerald | G05 `#3CC4B0` teal | G06 `#43C482` emerald |
| IV Connection | violet | G07 `#A98CF2` violet | G08 `#C792E6` lilac |
| V Transformation | amber / gold | G09 `#E8AC48` amber | G10 `#DCC06A` gold |

A gallery sets `--accent` and `--accent-soft` (accent at ~14% alpha) on its root; shared components read only those variables, so the same component looks native in every gallery.

Semantic feedback (never colour alone — always paired with an icon and words):
`ok` `#7DCB91` · `warn` `#E9B65A` · `bad` `#EE8574` · `info` `#8FB3F5`.

## Typography

| Role | Family | Size / leading |
| --- | --- | --- |
| Display (gallery titles) | Fraunces Variable, opsz high, weight 350–450 | clamp(2.6rem, 6vw, 5.5rem) / 1.0 |
| Exhibit title | Fraunces | clamp(1.9rem, 3.5vw, 3rem) / 1.08 |
| Section heading | Fraunces | 1.5rem / 1.2 |
| Body | Inter Variable | 1.0625rem / 1.6, max 68ch |
| Small / captions | Inter | 0.875rem / 1.5 |
| Labels (eyebrows) | JetBrains Mono, uppercase, tracking 0.14em | 0.72rem |
| Technical artefacts | JetBrains Mono | 0.85rem / 1.55 |

Rules: one display line per view; eyebrows only where they orient ("Wing II · Gallery 03"); no all-caps paragraphs; paragraph width ≤ 68ch.

## Space, shape, depth

- 4px base; section rhythm 96–160px desktop, 56–80px mobile.
- Radii: 2px (chips), 10px (panels), 999px (pills). Museum frames use 1px brass-tinted hairlines rather than heavy shadows.
- Depth via light, not shadow: an accent-tinted radial "spotlight" behind the active exhibit stage.

## Motion

- Durations: 150ms (state), 300ms (reveal), 600–900ms (scene transitions, entrance doors). Easing `cubic-bezier(.2,.7,.1,1)`.
- Motion explains: token selection slides in, signals travel along MCP wires, loops rotate per step, curves draw. No ambient loops except one slow 40s drift on the entrance constellation, which stops under reduced motion.
- `prefers-reduced-motion: reduce` → transitions become instant fades, animated sequences show their final state with a "Step" control. `MotionConfig reducedMotion="user"` wraps the app.

## Components (shared, `src/components`)

- **Chrome:** `SiteHeader` (logo, Map, Passport, About, progress ring), `Breadcrumbs`, `SkipLink`, `SiteFooter`.
- **Museum:** `GalleryHero` (motif + atmosphere), `Encounter` (a short arrival scene; characters introduced in passing, where relevant), `ExhibitPath` (four rooms, any order), `ExhibitNav` (gallery link · 01–04 selector · map), `ExhibitShell` (arrive → interact → discover → continue), `ExhibitPart` (progressive, never-locked parts), `StampSeal`, `AtlasOrb` (rings = capability level), `CharacterGlyph`.
- **Interaction primitives:** `ChoiceChips` (radio-like), `SortBoard` (click-to-assign trays with optional drag; keyboard: select item, choose tray), `Slider` (labelled, value text), `Toggle`, `Stepper` (sequential stages), `Meter`, `SimLabel` (simulation/fiction/illustrative badges), `Feedback` (live region with icon + text), `CodeBlock`, `Disclosure`.
- Exhibits compose primitives with bespoke SVG; they must not all look like card grids.

## Accessibility baseline

- Visible 2px brass focus ring with 2px offset on every interactive element.
- Every drag interaction has a click/keyboard equivalent (select → place); drag is an enhancement only.
- State changes announced via a polite live region inside `Feedback`.
- Target size ≥ 24×24 CSS px (WCAG 2.2 2.5.8); primary controls 44px tall.
- SVG diagrams have `role="img"` + `<title>`/`aria-label`, or a text equivalent next to them.

## Character style

Characters are geometric portrait glyphs (circle head, shoulder arc, one signature shape: Maya — clipboard notch, Alex — bracket glasses, Sarah — horizon line) in their accent ring. Atlas is never a face: an orb of concentric rings; rings = capability level (1–10), always labelled "AI companion (fictional)".

## Exhibit layout — "minimal outside, immersive inside"

One screen, one focal point, one meaningful experience. The shell (`ExhibitShell`) already provides
the gallery strip (gallery link, 01–04 selector, map), the title, a one-line kicker, the one- or
two-sentence objective, the simulation label + Reset, the completion moment, the discovery
(revelation, takeaway, reflection, "Go deeper") and previous/next. **An exhibit stage provides only
the interaction.** Reference implementation: `src/exhibits/g01/*`.

Rules for a stage:

1. **Checklist first, full width, no wrapper.** `<Checklist items={…} />` is the first child — a
   quiet ticking line, never in a sidebar column, never inside a box.
2. **Parts, not panels.** Multi-part exhibits use `<ExhibitPart number title intro ready>`.
   Part 1 gets `className="mt-10"`. A later part passes `ready={earlier part done}` so it opens
   on its own; the visitor can always open it early (nothing is locked). Single-flow exhibits use
   plain sections separated by `border-t hairline pt-10` and generous `space-y-14`.
3. **No cards inside cards.** Remove wrappers like `rounded-[14px] border hairline bg-ink-950 p-5`.
   Group with whitespace, alignment, a hairline (`border-t hairline`, `divide-y divide-line/60`),
   or a left rule (`border-l-2 border-accent/60 pl-5`) for quoted AI output.
4. **At most one "object" surface per screen** — the thing being examined (a memo, a draft, a
   diagram, a terminal): `rounded-[6px] bg-ivory/[0.045] p-6 sm:p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]`
   for paper; keep existing diagram/canvas visuals.
5. **Selectable options** use `ChoiceChips`, `Toggle`, `SortBoard`, or bare buttons with
   `rounded-full border border-line/70` (selected: `border-accent bg-accent-soft`), or list rows
   `rounded-[8px] px-3 py-3 hover:bg-ivory/[0.04]` (selected `bg-accent-soft`). No `bg-ink-850`
   filled tiles.
6. **Headings:** a part title is the `ExhibitPart` h2; sub-headings inside are `eyebrow` labels or
   `font-display text-xl`. Don't repeat the exhibit title or objective.
7. **Labels sparingly:** one `SimLabel` per kind, placed next to what it qualifies. Badges and
   pills only where they carry state (a verdict, a status).
8. **Accent colour** for the primary action, the current selection and key results only.
9. **Copy:** instructions ≤ two short sentences before interacting. Explanations belong in feedback
   after an action or in the shell's discovery section — not up front.
10. **Never shrink to fit.** Text stays ≥ 12px (`text-xs` minimum), touch targets ≥ 44px
    (`min-h-11`).
11. Keep every accessible name, role, live region, keyboard path and completion rule. If a visible
    label changes, update the gallery's e2e spec to match (never weaken an assertion).
