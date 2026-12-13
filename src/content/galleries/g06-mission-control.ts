import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g06: Gallery = {
  id: "g06",
  number: 6,
  slug: "mission-control",
  wingId: "engineering",
  title: "Mission Control",
  atmosphere: "The night shift. Emerald telemetry, and work that runs while people sleep.",
  source: "Claude Code in Action",
  accent: "#43C482",
  motif: "radar",
  arrival: "Less supervision means more trust is required — and trust needs controls you can enforce.",
  story: {
    setting: "Nova's operations centre, 11 p.m. Dashboards glow over empty desks.",
    lines: [
      { speaker: "sarah", text: "If Atlas can fix flaky tests overnight, Alex's team gets their mornings back." },
      { speaker: "alex", text: "Only if 'done' means verified — not just 'Atlas says it's done'." },
      { speaker: "atlas", text: "I can work unattended within the boundaries you configure. I can also be wrong." },
      { speaker: "narrator", text: "Sarah and Alex ask you to set up Mission Control." },
    ],
  },
  atlas: { level: 6, capability: "Runs longer, less supervised work inside enforced guardrails." },
  learningOutcome: "Greater autonomy requires stronger verification and enforceable controls.",
  reflection: "Where in your organisation is 'trust me, it's done' accepted without evidence?",
  onward: "Atlas is reliable inside Nova's code. In Wing IV it reaches out to the systems the business actually runs on.",
  stamp: { label: "Mission Control", motto: "Trust, but verify" },
  exhibits: [
    draftExhibit("g06", 1, "autonomy-console", "The Autonomy Console", "Allowed is not the same as correct."),
    draftExhibit("g06", 2, "safety-checkpoint", "The Safety Checkpoint", "Rules that can't be talked out of."),
    draftExhibit("g06", 3, "automation-scheduler", "The Automation Scheduler", "When, where and how work starts."),
    draftExhibit("g06", 4, "verification-center", "The Verification Center", "All green. Look closer."),
  ],
};
