import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g10: Gallery = {
  id: "g10",
  number: 10,
  slug: "future-enterprise",
  wingId: "transformation",
  title: "The Future Enterprise",
  atmosphere: "Dawn over a skyline. Not a new tool — a new way of working.",
  source: "Driving Enterprise Adoption of Claude",
  accent: "#DCC06A",
  motif: "horizon",
  arrival: "Buying licences is a technology decision. Changing how people work is an organisational transformation.",
  story: {
    setting: "The boardroom, one year into Nova's AI journey.",
    lines: [
      { speaker: "sarah", text: "One team is flying. Three haven't logged in. Two are worried about their jobs." },
      { speaker: "maya", text: "My team only took off once someone showed them it was safe to experiment." },
      { speaker: "atlas", text: "I can be part of how Nova works. Whether that helps depends on how Nova chooses to change." },
      { speaker: "narrator", text: "Sarah asks you to design Nova's organisation-wide adoption." },
    ],
  },
  atlas: { level: 10, capability: "Part of an organisation-wide practice with governance and shared know-how." },
  learningOutcome: "AI adoption is an organisational transformation, not merely a technology purchase.",
  reflection: "What would it take for your organisation to change how it works — not just what it buys?",
  onward: "You have walked every wing. Collect your souvenir — and take the questions home with you.",
  stamp: { label: "Future Enterprise", motto: "Transformation is human" },
  exhibits: [
    draftExhibit("g10", 1, "enterprise-blueprint", "The Enterprise Blueprint", "Staff the team. Set the controls."),
    draftExhibit("g10", 2, "j-curve", "The Productivity J-Curve", "Why things often get worse before they get better."),
    draftExhibit("g10", 3, "adoption-strategy", "The Adoption Strategy", "Activation, acceleration, expansion."),
    draftExhibit("g10", 4, "transformation-challenge", "The Transformation Challenge", "Everything you've learned, one company."),
  ],
};
