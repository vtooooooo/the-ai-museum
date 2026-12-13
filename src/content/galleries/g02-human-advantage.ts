import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g02: Gallery = {
  id: "g02",
  number: 2,
  slug: "human-advantage",
  wingId: "discovery",
  title: "The Human Advantage",
  atmosphere: "A warm studio where judgment, care and accountability stay in human hands.",
  source: "AI Fluency for Builders",
  accent: "#D8775A",
  motif: "overlap",
  arrival: "Atlas can do a lot. The harder question is what it should do — and who answers for the result.",
  story: {
    setting: "The planning room. A whiteboard covered in this quarter's tasks.",
    lines: [
      { speaker: "maya", text: "If Atlas can write, can't we just hand it the whole task list?" },
      { speaker: "alex", text: "It can draft and build fast. But some of these need judgment — or involve data it shouldn't see." },
      { speaker: "atlas", text: "I can help with many of these. I can't be accountable for the outcome." },
      { speaker: "narrator", text: "Maya and Alex ask you to decide how much responsibility Atlas should receive." },
    ],
  },
  atlas: { level: 2, capability: "Collaborates on drafts and implementation under clear human direction." },
  learningOutcome: "Delegate execution, not responsibility.",
  reflection: "Which part of your job would you happily delegate tomorrow — and which part must always carry your name?",
  onward: "With clear roles agreed, Nova wants Atlas inside its own software. Wing II opens the engine room.",
  stamp: { label: "Human Advantage", motto: "Delegate execution, not responsibility" },
  exhibits: [
    draftExhibit("g02", 1, "delegation-desk", "The Delegation Desk", "Who should do this: you, Atlas, or both?"),
    draftExhibit("g02", 2, "instruction-studio", "The Instruction Studio", "Turn a vague request into a clear brief."),
    draftExhibit("g02", 3, "review-room", "The Review Room", "It looks finished. Is it right?"),
    draftExhibit("g02", 4, "builders-journey", "The Builder's Journey", "Six stages, two loops, one accountable builder."),
  ],
};
