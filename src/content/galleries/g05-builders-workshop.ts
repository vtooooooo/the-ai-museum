import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g05: Gallery = {
  id: "g05",
  number: 5,
  slug: "builders-workshop",
  wingId: "engineering",
  title: "The Builder's Workshop",
  atmosphere: "Drafting tables under teal lamps. Plans first, then tools.",
  source: "Claude Code 101",
  accent: "#3CC4B0",
  motif: "drafting",
  arrival: "Atlas can now write and run code. Building well still takes a plan, permission and a careful review.",
  story: {
    setting: "Alex's workshop. A request from Maya pinned to the wall: a maintenance-request app for the shop floor.",
    lines: [
      { speaker: "maya", text: "My technicians need to log broken machines from their phones. Can Atlas build that?" },
      { speaker: "alex", text: "Atlas can write most of it. I'm still the one who decides what ships." },
      { speaker: "atlas", text: "Shall I explore the codebase first and propose a plan before changing anything?" },
      { speaker: "narrator", text: "Alex asks you to supervise the build, from first look to final commit." },
    ],
  },
  atlas: { level: 5, capability: "Reads and edits a codebase, runs commands — within permissions." },
  learningOutcome: "AI-assisted software development still requires planning, review, testing and accountability.",
  reflection: "What would you want to see before you put your name on someone else's work?",
  onward: "The app ships. Now Nova wants Atlas to keep working when nobody is watching. Mission Control is next door.",
  stamp: { label: "Builder's Workshop", motto: "Explore, plan, code, commit" },
  exhibits: [
    draftExhibit("g05", 1, "explore-plan-code-commit", "Explore, Plan, Code, Commit", "Supervise a build from first look to final commit."),
    draftExhibit("g05", 2, "permission-gate", "The Permission Gate", "How much should Atlas do without asking?"),
    draftExhibit("g05", 3, "memory-board", "The Engineering Memory Board", "What should Atlas remember about this project?"),
    draftExhibit("g05", 4, "repair-workshop", "The Repair Workshop", "“Done!” says Atlas. Check."),
  ],
};
