/** Source & attribution register rendered on the About page (mirrors docs/SOURCES.md). */

export const COURSES = [
  "AI: Capabilities & Limitations",
  "AI Fluency for Builders",
  "Claude Platform",
  "Claude Platform 101",
  "Claude Code 101",
  "Claude Code in Action",
  "Introduction to Model Context Protocol",
  "Introduction to Agent Skills",
  "Delivery Methodology",
  "Driving Enterprise Adoption of Claude",
] as const;

export const ASSETS = [
  { name: "Fraunces", use: "Display typography", licence: "SIL Open Font License 1.1", via: "Fontsource" },
  { name: "Inter", use: "Body typography", licence: "SIL Open Font License 1.1", via: "Fontsource" },
  { name: "JetBrains Mono", use: "Technical labels", licence: "SIL Open Font License 1.1", via: "Fontsource" },
  { name: "Illustrations, motifs, stamps, characters, diagrams", use: "Throughout", licence: "Original work for this project", via: "SVG & Canvas" },
] as const;

export const VERIFY_CLAIMS = [
  "Model families (Haiku, Sonnet, Opus, Fable) and their relative positioning",
  "Platform layer components and built-in tool names",
  "Managed Agents' components (Agent, Environment, Session, Events)",
  "Claude Code surfaces, permission mode names and slash commands",
  "Hook event names (SessionStart, PreToolUse, PostToolUse, Stop) and headless-mode flags",
  "CLAUDE.md levels and imports; Skill priority order, frontmatter fields and size guidance",
  "MCP Python SDK decorators and client function names",
  "Pilot cohort guidance and adoption-phase timelines",
] as const;
