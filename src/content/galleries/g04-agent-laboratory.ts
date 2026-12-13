import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g04: Gallery = {
  id: "g04",
  number: 4,
  slug: "agent-laboratory",
  wingId: "technology",
  title: "The Agent Laboratory",
  atmosphere: "A lab of orbiting loops, where answers become actions.",
  source: "Claude Platform 101",
  accent: "#7DB2F5",
  motif: "orbit",
  arrival: "An assistant answers. An agent works: it looks, decides, acts and checks — again and again.",
  story: {
    setting: "Lab bench 4. A stack of overdue maintenance tickets.",
    lines: [
      { speaker: "alex", text: "I don't want Atlas to tell me how to triage these tickets. I want it to triage them." },
      { speaker: "atlas", text: "To do that I would need tools: access to the ticket system, and rules for what I may change." },
      { speaker: "alex", text: "Then let's give you exactly what the job needs — and nothing more." },
      { speaker: "narrator", text: "Alex asks you to design Atlas's first agent." },
    ],
  },
  atlas: { level: 4, capability: "Works in a loop with tools, managed context and limits." },
  learningOutcome: "AI agents combine reasoning, tools, context and iterative execution.",
  reflection: "If you handed a new colleague a task and a set of keys, what rules would you give them first?",
  onward: "Atlas can act. In Wing III, Alex puts that ability to work building real software — under supervision.",
  stamp: { label: "Agent Laboratory", motto: "Observe, decide, act, verify" },
  exhibits: [
    draftExhibit("g04", 1, "build-an-agent", "Build an Agent", "Give it a goal, tools and rules. Press run."),
    draftExhibit("g04", 2, "tool-cabinet", "The Tool Cabinet", "What an agent can do depends on what it holds."),
    draftExhibit("g04", 3, "context-laboratory", "The Context Laboratory", "Better answers cost time. Choose wisely."),
    draftExhibit("g04", 4, "managed-agent-station", "The Managed Agent Station", "Long jobs need a control room."),
  ],
};
