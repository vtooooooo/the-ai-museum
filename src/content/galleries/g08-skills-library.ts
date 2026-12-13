import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g08: Gallery = {
  id: "g08",
  number: 8,
  slug: "skills-library",
  wingId: "connection",
  title: "The Skills Library",
  atmosphere: "Lamplight on violet spines. Expertise, written down once and found when needed.",
  source: "Introduction to Agent Skills",
  accent: "#C792E6",
  motif: "shelves",
  arrival: "If you keep explaining the same thing, it belongs on a shelf.",
  story: {
    setting: "First Monday of the month. Maya opens a new conversation with Atlas.",
    lines: [
      { speaker: "maya", text: "Atlas, the supplier report again: pull late deliveries, flag anything over five days, use the red-amber-green table…" },
      { speaker: "atlas", text: "Understood. I won't remember this next month unless it's saved somewhere I can find it." },
      { speaker: "maya", text: "Third month in a row. There has to be a better way." },
      { speaker: "narrator", text: "Maya asks you to turn her know-how into something reusable." },
    ],
  },
  atlas: { level: 8, capability: "Finds and applies reusable Skills when a task matches." },
  learningOutcome: "Reusable expertise improves consistency and efficiency without eliminating the need for verification.",
  reflection: "What do you explain to every new colleague? Could it be written once, well?",
  onward: "Atlas is connected and skilled. In Wing V, you lead Nova from a promising tool to proven value.",
  stamp: { label: "Skills Library", motto: "Teach once, apply often" },
  exhibits: [
    draftExhibit("g08", 1, "teach-once", "Teach Once", "Turn Maya's monthly explanation into a Skill."),
    draftExhibit("g08", 2, "knowledge-shelves", "The Knowledge Shelves", "Load only what the task needs."),
    draftExhibit("g08", 3, "expertise-exchange", "The Expertise Exchange", "Share expertise across people, teams and agents."),
    draftExhibit("g08", 4, "broken-skill", "The Broken Skill", "A Skill that does nothing. Find out why."),
  ],
};
