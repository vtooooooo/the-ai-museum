# The AI Museum — Product Specification

> *From artificial intelligence to human possibility.*
> Explore. Experience. Experiment. Understand.

Authoritative brief: `the-ai-museum/MASTER_PROMPT.md`. Knowledge foundation: `the-ai-museum/COURSE_KNOWLEDGE.md`.
This document turns the brief into concrete, buildable decisions.

## 1. Product in one paragraph

A free, no-login, browser-only digital exhibition. Visitors walk through five wings and ten galleries. Each gallery is a distinct exhibition with its own atmosphere, a short scene from the Nova Industries story and four hands-on exhibits. Every exhibit lets the visitor *do something first* (predict, inspect, sort, configure, wire, allocate, investigate), shows the consequence, and only then names the concept. Progress lives in the browser. Completing a gallery's four exhibits earns that gallery's passport stamp; all ten stamps unlock a downloadable souvenir that is explicitly *not* a credential.

## 2. Audience promise

- A non-technical visitor can finish any exhibit without knowing what an API, token or repository is. Jargon appears only after the experience, in the "Revelation" and optional "Deeper" layers.
- A technical visitor finds the real terms (`list_tools`, `PreToolUse`, `SKILL.md`, `/compact`) in the Deeper layer, accurate to the course material.

## 3. Information architecture & routes

| Route | Purpose |
| --- | --- |
| `/` | Entrance: cinematic hero, tagline, "Step inside" interaction, five-wing corridor preview, continue-progress, map access |
| `/map` | Interactive floor plan (SVG) of 5 wings × 2 galleries, with visited/completed/available states + accessible list view |
| `/wings/[wing]` | Wing view: theme, its two galleries, how it connects to neighbours |
| `/galleries/[gallery]` | Gallery: Arrival → Story (skippable) → exhibit path → Reflection → Souvenir (stamp) → Exploration (next) |
| `/galleries/[gallery]/[exhibit]` | Exhibit: objective → interaction → consequence → Revelation → Deeper → Reflection → next |
| `/passport` | Explorer Passport: 10 stamps, exhibit checklist, name, progress, souvenir download/share, reset with confirmation |
| `/about` | Purpose, inspiration, independence, fiction & simulation disclosure, attribution, sources register |

All gallery and exhibit pages are statically generated; unknown slugs return the museum's 404 ("This room is not part of the collection").

## 4. Connected story — Nova Industries

Nova Industries is a fictional, 70-year-old manufacturer of conveyor and packaging machinery. The visitor is invited in as a guest adviser and, by Gallery 09, becomes Nova's Forward Deployed Engineer.

| Character | Role | Visual | Arc |
| --- | --- | --- | --- |
| Maya | Operations Manager | copper-ringed portrait glyph | Curious sceptic → confident, careful AI user who builds reusable Skills |
| Alex | Software Engineer | teal portrait glyph | Hands-on builder → supervisor of autonomous engineering work |
| Sarah | CEO | gold portrait glyph | Cautious sponsor → leads organisation-wide adoption |
| Atlas | AI companion | abstract orb whose rings grow per gallery | Text generator → agent with tools, connections, skills, governance. Never presented as conscious, human or infallible. |

**Atlas capability ladder** (displayed on every gallery page):
G01 generates text only · G02 collaborates under human direction · G03 reachable by applications through an API · G04 uses tools in a loop · G05 edits code under permission · G06 runs with hooks and verification · G07 connects through MCP · G08 applies reusable Skills · G09 deployed in a measured pilot · G10 part of an organisation-wide practice.

Each gallery has: a one-line arrival, a 3–5 line scene (skippable), a reflection prompt and a forward link that continues the story. Galleries remain independently understandable — each scene re-establishes who is speaking.

## 5. Standard gallery & exhibit sequence

Gallery level: **Arrival** (hero with atmosphere motif) → **Story** (dialogue scene, skip button) → **Exhibits** (a path of four "rooms", not a card grid) → **Reflection** → **Souvenir** (stamp when the four exhibits are complete) → **Exploration** (recommended next gallery + map).

Exhibit level (inside `ExhibitShell`): **Objective** ("Your task") → **Interaction** → **Consequence** (visible, announced to screen readers) → **Revelation** (unlocked on completion; "Show me now" always available — never trapped) → **Deeper understanding** (collapsible, technical terms) → **Reflection** → reset/replay + next exhibit.

Completion rule: each exhibit defines meaningful completion criteria in its simulation module (e.g. "every claim judged correctly"). Completing all four exhibits of a gallery awards its stamp. Galleries are never locked.

## 6. Exhibit specifications (40)

Mechanics are deliberately varied. "Done when" is the completion criterion enforced in code. All AI-like outputs are prewritten and labelled **Educational simulation**.

### Wing I — Discovery (copper / terracotta)

**G01 The Hall of Intelligence** — *Maya meets Atlas and learns that fluent is not the same as correct.* Atmosphere: a dark observatory of floating word-constellations.

1. **The Prediction Machine** — branching word-by-word sentence builder with *illustrative* probability bars. A "pretrained vs fine-tuned" switch shows the same prompt continued like raw web text vs like a helpful answer. *Done when:* two different complete sentences built and both training stages viewed.
2. **The Confidence Trap** — evidence inspection. Atlas's confident supplier briefing contains six claims; three fictional record drawers (registry, invoices, certification index) let the visitor verify each and mark it supported/unsupported. Then four Atlas replies are matched to sycophancy, verbosity, overcaution, hallucination. *Done when:* all claims judged correctly and all behaviours matched.
3. **The Memory Chamber** — a finite context vessel. Visitor loads instructions, documents and messages until it overflows, then chooses a strategy (summarise, drop oldest, retrieve selectively) and asks a question whose answer sits mid-document. Shows information loss and an illustrative primacy–recency attention band, explicitly labelled as a tendency, not a fixed rule. *Done when:* window overflowed, at least two strategies tried, question asked.
4. **Two Kinds of Intelligence** — sorting (predictive vs generative) of six systems, then a steerability console: audience/length/tone dials re-shape a simulated product description; one combination visibly misses a constraint ("steerable ≠ perfectly obedient"). *Done when:* all six sorted correctly and three distinct instruction settings tried.

**G02 The Human Advantage** — *Maya and Alex decide how much responsibility Atlas should get.* Atmosphere: warm studio light, two overlapping circles.

1. **The Delegation Desk** — eight Nova tasks dealt to Human / Together / Atlas trays. Each task has acceptable and unsafe placements (confidential data, judgment calls, repetitive work, implementation). *Done when:* all eight placed with no unsafe placement.
2. **The Instruction Studio** — a vague request is upgraded ingredient by ingredient (goal, context, constraints, example, success criteria); the simulated draft and a quality checklist change with each ingredient; before/after comparison. *Done when:* all five ingredients added and the comparison viewed.
3. **The Review Room** — a polished memo beside Maya's brief. Visitor flags passages and names the problem (missing requirement, wrong assumption, unverified claim, calculation error, overconfidence); decoys exist. Ends with a diligence decision: ship / revise / discard. *Done when:* ≥4 of 5 issues found and a responsible decision taken.
4. **The Builder's Journey** — order six stages (empathy → shipping), mark who leads each, explore the inner loop (description ⇄ discernment) and outer loop (delegation ⇄ diligence), and toggle the three foundations (algorithms, data, compute). *Done when:* correct order, both loops explored, foundations tested.

### Wing II — Technology (deep blue)

**G03 The Engine Room** — *Nova wants Atlas inside its own software, not just a chat window.* Atmosphere: blueprint grid, pipes and pressure gauges.

1. **Behind the Conversation** — request assembler (model, system prompt, messages, max tokens) with a live request preview; "Send" animates app → API → model → response with stop reason and token usage. Missing messages → simulated error; tiny max tokens → truncated response. *Done when:* one successful request and one failure/truncation observed.
2. **Choose Your Engine** — five Nova jobs matched to Haiku / Sonnet / Opus / Fable using only the course's qualitative characteristics (no scores). Over-provisioning "works, costs more"; under-provisioning "may struggle". *Done when:* every job has a non-under-provisioned engine.
3. **Build the Platform** — place twelve components into Primitives / Infrastructure / Controls, then survive three moments: launch, 10× growth, Sarah's audit. *Done when:* all placed correctly and all three moments passed.
4. **The Resource Control Panel** — sliders for daily requests, input/output size, model tier; toggles for caching and a usage limit. Illustrative usage units and latency, transparent formula. Then match API, SDK, CLI and Console to what each is for. *Done when:* the target daily budget met and the four tools matched.

**G04 The Agent Laboratory** — *Alex turns Atlas from a conversationalist into a task-doer.* Atmosphere: lab benches, orbiting loop rings.

1. **Build an Agent** — choose objective, tools, instructions, constraints; run an animated observe → decide → act → verify loop with a readable step log. Missing tool → stuck; missing approval constraint → flagged action. *Done when:* a successful, properly constrained run.
2. **The Tool Cabinet** — four tool slots, six tools (web search, code execution, web fetch, memory, database, Bash), five challenges that light up as they become solvable. *Done when:* all challenges solvable with the chosen loadout.
3. **The Context Laboratory** — switches for just-in-time retrieval, compaction, prompt caching, memory and a thinking-budget dial; gauges for quality, time, resource use. Two missions ("hard question, careful answer" and "repeated questions, fast and lean"). *Done when:* both missions satisfied.
4. **The Managed Agent Station** — explore Agent / Environment / Session / Events, run a long task with a live event stream including a retry, a permission request (visitor decides) and an evaluation by a second agent; then relate Platform APIs, MCP, Skills and Claude Code. *Done when:* run completed with the permission handled and the relations matched.

### Wing III — Engineering (teal / emerald)

**G05 The Builder's Workshop** — *Alex builds Nova's maintenance-request app with Atlas.* Atmosphere: drafting tables, rulers, warm workshop lamps over teal.

1. **Explore, Plan, Code, Commit** — five-station journey: choose relevant files, catch the flawed plan step before approving, watch the change, send back a failing test, approve the commit. *Done when:* the journey completes with the flaw caught and the test fixed.
2. **The Permission Gate** — modes Manual / Accept Edits / Plan / Auto (course terms) against a queue of six actions; the gate shows proceed / ask / blocked; visitor answers approval prompts, including a dangerous delete. *Done when:* two modes tried and the dangerous action denied.
3. **The Engineering Memory Board** — pin good project instructions to a CLAUDE.md board (reject vague/noisy ones), then manage a growing session with context / compact / clear and see what survives a fresh start. *Done when:* a clean board and both compact and clear used.
4. **The Repair Workshop** — "Done!" says Atlas. Inspect the diff, delegate an independent review, rewind an unwanted change; then match subagents, Skills, MCP and hooks to situations. *Done when:* both hidden problems found, change rewound, matching complete.

**G06 Mission Control** — *Nova lets Atlas work with less direct supervision.* Atmosphere: night-shift operations room, radar sweeps, emerald telemetry.

1. **The Autonomy Console** — choose among six permission modes, a vague vs measurable goal and a supervision level; run and see that an action can be *authorised* yet *wrong*. *Done when:* a run with a measurable goal, and the authorisation-vs-correctness distinction made.
2. **The Safety Checkpoint** — attach rules to SessionStart / PreToolUse / PostToolUse / Stop; replay a long session twice — instruction-only vs hook-enforced — to see probabilistic vs deterministic behaviour. *Done when:* rules on correct events and the comparison run.
3. **The Automation Scheduler** — five jobs matched to scheduled task, headless run, GitHub event, parallel worktrees and Agent SDK; "simulate the week" plays a timeline of how each starts and finishes. *Done when:* all jobs matched and the week simulated.
4. **The Verification Center** — a green "all tests pass" report hides weakened tests, partial test runs, an unreviewed diff and a risky plugin. Inspect evidence tabs and file findings, then map nine components to their purpose (how / what / who / when / where…). *Done when:* ≥3 findings filed and the map complete.

### Wing IV — Connection (violet)

**G07 The Connection Hub** — *Atlas needs Nova's inventory, CRM, email and documents.* Atmosphere: switchboard of glowing violet lines.

1. **The Universal Connector** — wire 3 AI apps to 4 systems by custom integrations (12 cables, maintenance counter), then switch to MCP (7 connections). Analogy clarified with what MCP actually standardises. *Done when:* both wiring modes completed.
2. **Follow the Signal** — step through host → client → server → system: initialise, discover tools, model selects a tool, call with arguments, result returns; inspect each message; stdio vs HTTP transport switch. *Done when:* one full round-trip.
3. **Three Doors** — Tools (model-controlled), Resources (application-controlled), Prompts (user-controlled); eight scenarios walk through the right door. *Done when:* all eight correct.
4. **The Connection Inspector** — simplified inspector: run a valid call, an invalid argument, a missing resource and a permission failure; optional code view of `@mcp.tool`, type hints → schema, `list_tools`, `call_tool`, `read_resource`, `list_prompts`, `get_prompt`. *Done when:* all four outcomes observed.

**G08 The Skills Library** — *Maya is tired of re-explaining the monthly supplier report.* Atmosphere: a quiet library, lamplight on violet spines.

1. **Teach Once** — repetition counter; assemble a SKILL.md (name, description, instructions) from Maya's repeated explanations; test four incoming requests against the description (semantic matching); a vague description misfires. *Done when:* a skill that triggers correctly on all tests.
2. **The Knowledge Shelves** — shelve items into SKILL.md / references / scripts / assets; run two requests and watch only the relevant shelves load (progressive disclosure, context meter, 500-line guidance). *Done when:* correct shelving and two requests run.
3. **The Expertise Exchange** — place skills at personal / project / enterprise / plugin levels, resolve a name conflict by priority (as described in the course), configure allowed/disallowed tools, see that a fresh subagent does not inherit activated skills unless preloaded. *Done when:* all three scenarios solved.
4. **The Broken Skill** — a skill that "does nothing". Read validator output and debug log; fix frontmatter, description, path, dependency and tool permission; then distinguish Skills from CLAUDE.md, hooks, MCP, slash commands and subagents. *Done when:* all faults fixed and distinctions matched.

### Wing V — Transformation (amber / gold)

**G09 The Delivery Studio** — *The visitor becomes Nova's Forward Deployed Engineer.* Atmosphere: strategy studio, amber light, pinned plans.

1. **Find the Opportunity** — investigate six candidate use cases (reveal facts on volume, complexity, measurability, readiness), classify marginal vs structural, choose the pilot. *Done when:* all classified and a qualified pilot chosen.
2. **Design the Pilot** — configure cohort, ownership, scope, duration, baseline, threshold and assessment date; simulate the 30-day activation timeline whose events follow from the configuration. Cohort size guidance shown as the course's recommendation, not a universal law. *Done when:* a healthy pilot simulated through Day 30.
3. **Prove the Value** — ROI scorecard across productivity, quality, adoption and sentiment with every input marked *assumed* or *measured*; transparent formulas; evidence-strength meter. *Done when:* every category measured and the formula viewed.
4. **The Handoff Challenge** — pack the handoff kit, fast-forward six months to see which failure modes appear, then assemble the four-part Delivery Plan Pack. *Done when:* a kit with no failure modes and the pack assembled.

**G10 The Future Enterprise** — *Sarah wants AI to become how Nova works, not a tool it bought.* Atmosphere: dawn over a skyline, gold horizon lines.

1. **The Enterprise Blueprint** — staff the cross-functional team (five roles), then configure SSO, SCIM, permissions, data retention, integrations and usage limits via building analogies. *Done when:* roles correct and all controls set.
2. **The Productivity J-Curve** — sliders for training, leadership support, psychological safety/experimentation and enablement drive a deterministic illustrative curve: dip, recovery, or a plateau below baseline. *Done when:* both a recovering and a non-recovering curve observed.
3. **The Adoption Strategy** — allocate 100 points across technology, people, leadership and governance through Activation → Acceleration → Expansion; leading and lagging indicators respond; match champions vs trainers. *Done when:* all three phases passed and the roles matched.
4. **The Transformation Challenge** — capstone: five rounds (use case, capabilities, governance, evidence review, scaling with a Center of Excellence) moving a Nova dashboard (value, trust, adoption, risk). Ending narrative depends on choices. *Done when:* all five rounds completed.

## 7. Passport & souvenir

- Ten unique stamps (gallery motif in a dated ring), exhibit checklist with links back, overall percentage, optional visitor name (stored locally only).
- Souvenir: client-side Canvas PNG, 1200×630 (social) — name, stamps collected, date, and the line *"Completed The AI Museum — an independent educational exhibition. Not an official Anthropic credential."* Download always; Web Share where the browser supports file sharing.
- Available at any progress level as a "journey card"; it becomes a "completion souvenir" only when all ten stamps are collected. It never says "certified".

## 8. Integrity rules

- Every AI-like output: labelled "Educational simulation — prewritten, not a live AI response".
- Nova Industries, people, suppliers, figures: labelled fictional where they appear.
- Probabilities, costs, usage units, J-curves, ROI figures: labelled illustrative.
- Product-specific details (model names, permission mode names, slash commands, hook events, skill priority) are attributed to the course material and listed in `docs/SOURCES.md` as *verify before publication*.
- No chatbot, no free-text box pretending to be answered by an AI.

## 9. Out of scope

Accounts, servers, databases, live AI calls, analytics, 3D engines, video.
