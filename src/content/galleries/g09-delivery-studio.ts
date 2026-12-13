import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g09: Gallery = {
  id: "g09",
  number: 9,
  slug: "delivery-studio",
  wingId: "transformation",
  title: "The Delivery Studio",
  atmosphere: "Amber light over pinned plans. Where promising ideas must prove their worth.",
  source: "Delivery Methodology",
  accent: "#E8AC48",
  motif: "steps",
  arrival: "You are now Nova's Forward Deployed Engineer. Your job: measurable value the client can sustain without you.",
  story: {
    setting: "Strategy studio. Sarah has blocked out 30 days on the calendar.",
    lines: [
      { speaker: "sarah", text: "Every team wants an AI project. I can fund one pilot properly. Which one?" },
      { speaker: "alex", text: "Whichever we pick, we need to measure where we started — or we'll never prove anything." },
      { speaker: "maya", text: "And someone has to own it after you leave." },
      { speaker: "narrator", text: "Sarah asks you to qualify, design, prove and hand off Nova's first pilot." },
    ],
  },
  atlas: { level: 9, capability: "Deployed in a structured pilot with baselines and owners." },
  learningOutcome: "Successful AI deployment requires measurable outcomes and sustainable client ownership.",
  reflection: "How would you prove — with evidence — that a change at work actually helped?",
  onward: "The pilot works. Sarah's next question is bigger: how does the whole company change?",
  stamp: { label: "Delivery Studio", motto: "Measure, prove, hand off" },
  exhibits: [
    draftExhibit("g09", 1, "find-the-opportunity", "Find the Opportunity", "Faster, or fundamentally different?"),
    draftExhibit("g09", 2, "design-the-pilot", "Design the Pilot", "Thirty days to prove it."),
    draftExhibit("g09", 3, "prove-the-value", "Prove the Value", "Assumptions are not evidence."),
    draftExhibit("g09", 4, "handoff-challenge", "The Handoff Challenge", "Will it still work six months after you leave?"),
  ],
};
