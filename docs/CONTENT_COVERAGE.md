# Content Coverage Matrix

Maps every concept in `COURSE_KNOWLEDGE.md` to the exhibit(s) that teach it. Exhibit IDs are `gNN-eN` (see `src/content/galleries`). Each exhibit's `sourceConcepts` field in code references the concept IDs below (e.g. `c1.tokens`), and `tests/unit/coverage.test.ts` fails if any concept listed here is not referenced by at least one exhibit.

Status: ✅ implemented & tested · 🔶 implemented, flagged for product verification (see SOURCES.md)

## 1. AI: Capabilities & Limitations

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c1.fluency4d | AI Fluency 4Ds (delegation, description, discernment, diligence) | g02-e4 Builder's Journey | g02-e1, g02-e2, g02-e3 | ✅ |
| c1.tradVsGen | Traditional (predictive) vs generative AI | g01-e4 Two Kinds | — | ✅ |
| c1.tokens | Next-token prediction; capability & hallucination limit | g01-e1 Prediction Machine | g01-e2 | ✅ |
| c1.training | Pretraining vs fine-tuning | g01-e1 Prediction Machine | — | ✅ |
| c1.behaviours | Sycophancy, verbosity, overcaution, hallucination, unreliable confidence | g01-e2 Confidence Trap | g02-e3 | ✅ |
| c1.oversight | Human oversight of emails, resumes, contact research, images | g01-e2 Confidence Trap (reflection) | g02-e3 Review Room | ✅ |
| c1.knowledge | Knowledge: cutoff, outdated info, bias, uneven coverage | g01-e2 Confidence Trap | g04-e2 (search tool) | ✅ |
| c1.context | Working memory / context window limits | g01-e3 Memory Chamber | g05-e3, g04-e3 | ✅ |
| c1.primacyRecency | Primacy–recency tendency (illustrative) | g01-e3 Memory Chamber | — | ✅ |
| c1.steerability | Steerability without guaranteed obedience | g01-e4 Two Kinds | g02-e2 | ✅ |
| c1.mitigations | Mitigations table (search/tools, MCP, memory/summaries/projects, skills/multi-agent, clear roles/format/rules) | g01-e3 Memory Chamber (revelation) | g04-e2, g07, g08, g02-e2 | ✅ |
| c1.principle | "Prediction engine, not a guaranteed source of truth" | G01 learning outcome | — | ✅ |

## 2. AI Fluency for Builders

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c2.delegation | Delegation; implementation yes, judgment no | g02-e1 Delegation Desk | g10-e4 | ✅ |
| c2.description | Description; owning specifications | g02-e2 Instruction Studio | — | ✅ |
| c2.discernment | Discernment: blind spots, gaps, accuracy | g02-e3 Review Room | g06-e4 | ✅ |
| c2.diligence | Diligence: ownership, willingness to discard/rebuild | g02-e3 Review Room | g05-e4 | ✅ |
| c2.responsible | Responsible delegation: nuance, judgment, confidential info | g02-e1 Delegation Desk | — | ✅ |
| c2.foundations | Algorithms, data, compute | g02-e4 Builder's Journey | — | ✅ |
| c2.loops | Inner loop (description+discernment), outer loop (delegation+diligence) | g02-e4 Builder's Journey | — | ✅ |
| c2.toolkit | Builder's toolkit: empathy, design, architecture, implementation, judgment, shipping | g02-e4 Builder's Journey | g05-e1 | ✅ |
| c2.principle | "Delegate execution, not responsibility" | G02 learning outcome | — | ✅ |

## 3. Claude Platform

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c3.programmatic | Building programmatically vs conversational UI | g03-e1 Behind the Conversation | — | ✅ |
| c3.control | Control over model, tokens, tools, responses | g03-e1 | g03-e4 | ✅ |
| c3.components | REST APIs, SDKs, CLI, console (keys, usage, prompt testing) | g03-e4 Resource Control Panel | — | 🔶 |
| c3.layers | Primitives / Infrastructure / Controls and their components | g03-e3 Build the Platform | — | 🔶 |
| c3.models | Haiku / Sonnet / Opus / Fable characteristics | g03-e2 Choose Your Engine | g03-e4 | 🔶 |
| c3.principle | "Build with primitives, scale with infrastructure, run with controls" | G03 learning outcome | — | ✅ |

## 4. Claude Platform 101

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c4.api | API: models, system prompts, messages, token limits | g03-e1 Behind the Conversation | — | ✅ |
| c4.modelSelection | Choosing by complexity, speed, quality, cost | g03-e2 Choose Your Engine | — | ✅ |
| c4.agentLoop | Observe, decide, act, repeat | g04-e1 Build an Agent | g05 intro | ✅ |
| c4.toolUse | Tool use via predefined functions | g04-e2 Tool Cabinet | g07-e2 | ✅ |
| c4.thinking | Extended thinking: depth vs time/cost | g04-e3 Context Laboratory | — | ✅ |
| c4.builtinTools | Web search, code execution, web fetch, memory, Bash | g04-e2 Tool Cabinet | — | 🔶 |
| c4.skills | Skills as reusable instructions/scripts/resources | g04-e4 (relations) | G08 | ✅ |
| c4.mcp | MCP reduces integration effort | g04-e4 (relations) | G07 | ✅ |
| c4.contextMgmt | Just-in-time retrieval, compaction, prompt caching, memory | g04-e3 Context Laboratory | g01-e3 | ✅ |
| c4.managedAgents | Managed agents: long-running, multi-agent coordination, evaluation, permissions | g04-e4 Managed Agent Station | — | 🔶 |
| c4.managedComponents | Agent, Environment, Session, Events | g04-e4 Managed Agent Station | — | 🔶 |
| c4.claudeCode | Claude Code as coding agent | g04-e4 (relations) | G05 | ✅ |

## 5. Claude Code 101

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c5.agenticLoop | Gather context, act, verify, correct | g05-e1 Explore, Plan, Code, Commit | g04-e1 | ✅ |
| c5.surfaces | Terminal, VS Code, JetBrains, Desktop, Web | g05-e1 (deeper) | — | 🔶 |
| c5.permissionModes | Manual, Accept Edits, Plan, Auto | g05-e2 Permission Gate | g06-e1 | 🔶 |
| c5.workflow | Explore → Plan → Code → Commit | g05-e1 | — | ✅ |
| c5.contextCommands | /context, /compact, /clear | g05-e3 Engineering Memory Board | — | 🔶 |
| c5.review | /diff, /code-review, /rewind, human validation | g05-e4 Repair Workshop | g06-e4 | 🔶 |
| c5.claudeMd | CLAUDE.md persistent project instructions | g05-e3 | g06-e4, g08-e4 | ✅ |
| c5.subagents | Subagents in isolated context windows | g05-e4 | g08-e3 | ✅ |
| c5.skillsCommands | Skills & slash commands | g05-e4 | G08 | ✅ |
| c5.mcp | MCP in Claude Code (local/remote servers) | g05-e4 | G07 | ✅ |
| c5.hooks | Hooks: deterministic, event-driven automation | g05-e4 | g06-e2 | ✅ |

## 6. Claude Code in Action

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c6.steering | Plan mode, targeted /compact, rewind, /goal, /loop, worktrees | g06-e1 Autonomy Console | g06-e3, g05-e3 | 🔶 |
| c6.claudeMdOpt | Concise, specific, verifiable CLAUDE.md; managed/user/project/local levels; imports | g05-e3 (deeper) | g06-e4 | 🔶 |
| c6.verificationSkills | Verification skills incl. weakened-test detection | g06-e4 Verification Center | — | ✅ |
| c6.permissionModes | Six modes incl. Don't Ask, Bypass; Auto judges safety not correctness | g06-e1 Autonomy Console | — | 🔶 |
| c6.hooks | PreToolUse, PostToolUse, Stop, SessionStart | g06-e2 Safety Checkpoint | — | 🔶 |
| c6.scheduled | Scheduled tasks via schedule, API, GitHub events | g06-e3 Automation Scheduler | — | 🔶 |
| c6.headless | Headless `-p`, JSON output, resume, CI/CD | g06-e3 | — | 🔶 |
| c6.sdk | Agent SDK (Python/TypeScript) | g06-e3 | g06-e4 | ✅ |
| c6.github | GitHub Actions & managed Code Review | g06-e3 | — | 🔶 |
| c6.unsupervised | More verification as supervision decreases; fresh-session/subagent review | g06-e4 Verification Center | — | ✅ |
| c6.plugins | Plugins package skills/subagents/hooks/MCP; inspect before install | g06-e4 | g08-e3 | ✅ |
| c6.distinction | CLAUDE.md / Skills / Hooks / Permission modes / Subagents / Scheduled tasks / Worktrees / SDK / Plugins | g06-e4 Verification Center | g08-e4 | ✅ |

## 7. Introduction to MCP

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c7.intro | Standardised layer vs bespoke integrations | g07-e1 Universal Connector | — | ✅ |
| c7.clients | Clients: discovery, execution, transports (stdio/HTTP) | g07-e2 Follow the Signal | — | ✅ |
| c7.tools | `@mcp.tool`, type hints, Pydantic fields → schema & validation | g07-e4 Connection Inspector | — | ✅ |
| c7.inspector | MCP Inspector for testing | g07-e4 | — | ✅ |
| c7.clientImpl | `list_tools()`, `call_tool()` | g07-e2 | g07-e4 | ✅ |
| c7.resources | Direct & templated resources, `@mcp.resource`, text/JSON/binary | g07-e3 Three Doors | g07-e4 | ✅ |
| c7.readResource | `read_resource()`, autocomplete, injecting into prompts | g07-e4 | — | ✅ |
| c7.prompts | `@mcp.prompt` reusable parameterised prompts | g07-e3 | g07-e4 | ✅ |
| c7.promptClient | `list_prompts()`, `get_prompt()` | g07-e4 | — | ✅ |
| c7.primitives | Tools (model) / Resources (app) / Prompts (user) | g07-e3 Three Doors | — | ✅ |

## 8. Introduction to Agent Skills

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c8.skills | Teach once, apply when relevant | g08-e1 Teach Once | — | ✅ |
| c8.creation | SKILL.md metadata + instructions; semantic matching on descriptions | g08-e1 | g08-e4 | ✅ |
| c8.priority | Personal / project / enterprise; priority Enterprise → Personal → Project; plugin namespacing | g08-e3 Expertise Exchange | — | 🔶 |
| c8.config | Frontmatter: description, model, allowed-tools, disallowed-tools | g08-e3 | g08-e4 | 🔶 |
| c8.progressive | Progressive disclosure; SKILL.md under 500 lines | g08-e2 Knowledge Shelves | — | ✅ |
| c8.scripts | Scripts executed without loading source into context | g08-e2 | — | ✅ |
| c8.sharing | Git repos, plugins, managed settings | g08-e3 | — | ✅ |
| c8.subagents | Subagents preload skills; fresh contexts don't inherit | g08-e3 | — | ✅ |
| c8.troubleshooting | Structure, YAML, descriptions, conflicts, dependencies, permissions, paths; validator, `--debug` | g08-e4 Broken Skill | — | 🔶 |
| c8.vsFeatures | Skills vs CLAUDE.md, slash commands, subagents, hooks, MCP | g08-e4 | g06-e4 | ✅ |
| c8.principle | "If you repeatedly explain the same thing, turn it into a skill" | G08 learning outcome | — | ✅ |

## 9. Delivery Methodology

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c9.qualification | Marginal vs structural; volume, complexity, measurability, readiness | g09-e1 Find the Opportunity | g10-e4 | ✅ |
| c9.patterns | Modernisation, feature dev, migration, test coverage/documentation | g09-e1 | — | ✅ |
| c9.pilot | ≥15 developers who own the use case; scope, duration, baselines, thresholds, dates | g09-e2 Design the Pilot | — | ✅ (presented as course guidance) |
| c9.activation | 30-day activation: pre-kickoff, week 1, weeks 2–3, week 4, day 30 | g09-e2 | — | ✅ |
| c9.roi | Productivity, quality, adoption, sentiment; before/after → business value | g09-e3 Prove the Value | g10-e4 | ✅ |
| c9.change | Supervised → autonomous; productivity dips, plateaus, coaching | g09-e2 (timeline) | g10-e2 | ✅ |
| c9.champion | Champion: CLAUDE.md, onboarding, skills, office hours, escalation | g09-e4 Handoff Challenge | g10-e3 | ✅ |
| c9.failures | Missing baselines, no champion, marginal use case, supervised stagnation, stale CLAUDE.md, weak narrative, delayed access | g09-e4 | g09-e2 | ✅ |
| c9.handoff | Documentation, skills, ROI evidence, escalation path | g09-e4 | — | ✅ |
| c9.planPack | Qualification, pilot design, ROI scorecard, champion plan | g09-e4 | — | ✅ |

## 10. Driving Enterprise Adoption

| ID | Concept | Primary exhibit | Reinforced in | Status |
| --- | --- | --- | --- | --- |
| c10.phases | Activation (1–2 mo), Acceleration (2–6), Expansion (6+) | g10-e3 Adoption Strategy | — | ✅ |
| c10.team | PM, Executive Sponsor, IT Lead, Enablement Lead, Comms Lead; licensing, governance, launch | g10-e1 Enterprise Blueprint | — | ✅ |
| c10.technical | SSO, SCIM, permissions, retention, integrations, usage limits, collaboration policies | g10-e1 | — | ✅ |
| c10.culture | Executive-led adoption, growth mindset, sharing & celebrating | g10-e3 | g10-e2 | ✅ |
| c10.jcurve | Productivity J-curve; psychological safety & support | g10-e2 Productivity J-Curve | — | ✅ |
| c10.indicators | Leading vs lagging indicators | g10-e3 | — | ✅ |
| c10.enablement | Training, champions, hackathons, competitions, communities | g10-e3 | — | ✅ |
| c10.launch | Purpose, enablement hub, realistic expectations, publicise wins | g10-e1 (launch step) | g10-e4 | ✅ |
| c10.coe | Center of Excellence | g10-e4 Transformation Challenge | — | ✅ |
| c10.expansion | Quantify ROI, replicate workflows, advanced capabilities | g10-e4 | — | ✅ |
| c10.championsTrainers | Champions vs trainers | g10-e3 | — | ✅ |
| c10.principle | "Licences are a technology decision; changing work is organisational transformation" | G10 learning outcome | — | ✅ |
