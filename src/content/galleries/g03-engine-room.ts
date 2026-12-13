import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g03: Gallery = {
  id: "g03",
  number: 3,
  slug: "engine-room",
  wingId: "technology",
  title: "The Engine Room",
  atmosphere: "Blueprints, pressure gauges and the pipes that carry every request.",
  source: "Claude Platform",
  accent: "#6F96F0",
  motif: "gears",
  arrival: "Behind every chat window is a machine room. Nova wants its own software to talk to the engine directly.",
  story: {
    setting: "Nova's server room. Alex has a half-built maintenance portal open.",
    lines: [
      { speaker: "sarah", text: "Copying answers out of a chat window won't scale to two thousand machines." },
      { speaker: "alex", text: "Then our own app should send Atlas structured requests — and we choose the engine for each job." },
      { speaker: "sarah", text: "And I want to know what it costs and who controls it." },
      { speaker: "narrator", text: "Alex asks you to help assemble the request, choose the engines and build the platform." },
    ],
  },
  atlas: { level: 3, capability: "Reachable by Nova's own applications through an API." },
  learningOutcome:
    "AI applications require deliberate choices about intelligence, infrastructure, scalability and governance: build with primitives, scale with infrastructure, run with controls.",
  reflection: "When you choose a tool at work, how do you balance speed, quality and cost?",
  onward: "Atlas can now be called by Nova's software. Next door, Alex teaches it to act, not just answer.",
  stamp: { label: "Engine Room", motto: "Build, scale, run" },
  exhibits: [
    draftExhibit("g03", 1, "behind-the-conversation", "Behind the Conversation", "Assemble a request. Watch it travel."),
    draftExhibit("g03", 2, "choose-your-engine", "Choose Your Engine", "The right model is the one that fits the job."),
    draftExhibit("g03", 3, "build-the-platform", "Build the Platform", "Primitives, infrastructure, controls."),
    draftExhibit("g03", 4, "resource-control-panel", "The Resource Control Panel", "Every request has a weight."),
  ],
};
