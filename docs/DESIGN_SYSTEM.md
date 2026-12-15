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

- **Chrome:** `SiteHeader` (logo, Map, Passport, About, progress ring), `SkipLink`, `SiteFooter`.
- **Exhibit:** `ExhibitView` (title → activity → takeaway → Next), `GalleryStart`, `BadgeView`. Activity kit (`exhibits/kit.tsx`): `Ask` (conversation bar with tappable examples), `Says`/`You` (simulated reply, your words), `Choice`, `Chip`, `Stepper`, `Steps` (an agent's log, revealed step by step), `Note`. Working objects: `TaskApp`, the mannequin, fridge, route map and maze — drawn with SVG and tokens, no images.
- **Museum:** `StampSeal` (badge), `Motif` (ten line drawings, one per moment of the day), `MuseumMap`.
- **Primitives:** `Button`/`ButtonLink`, `Disclosure` ("Go deeper"), `Feedback` (live region), `SimLabel`, `Icon`.

## Accessibility baseline

- Visible 2px brass focus ring with 2px offset on every interactive element.
- Every drag interaction has a click/keyboard equivalent (select → place); drag is an enhancement only.
- State changes announced via a polite live region inside `Feedback`.
- Target size ≥ 24×24 CSS px (WCAG 2.2 2.5.8); primary controls 44px tall.
- SVG diagrams have `role="img"` + `<title>`/`aria-label`, or a text equivalent next to them.

## Exhibit layout — one screen, one focal point

There are no characters: the visitor is "you", and each gallery is a moment of one ordinary day.

1. **Understand:** a short title; at most one sentence of instruction; the activity right below. No eyebrow, tagline or intro panel.
2. **Experience:** one interaction, built from plain buttons and pills — never cards in cards, never a dashboard.
3. **Learn:** shown only after acting. Feedback on the choice, then one or two everyday sentences with the term last (accented). "Go deeper" only where the idea needs it.
4. **Next:** one accent button. After exhibit 4 it leads to the badge.
5. Accent colour only for the primary action, the current choice and the key term. Text ≥ 12px, targets ≥ 44px — remove words rather than shrink them.
