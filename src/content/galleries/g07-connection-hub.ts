import { draftExhibit } from "../draft";
import type { Gallery } from "../types";

export const g07: Gallery = {
  id: "g07",
  number: 7,
  slug: "connection-hub",
  wingId: "connection",
  title: "The Connection Hub",
  atmosphere: "A switchboard of violet light, where every line speaks the same language.",
  source: "Introduction to Model Context Protocol",
  accent: "#A98CF2",
  motif: "switchboard",
  arrival: "Atlas is clever but isolated. Nova's knowledge lives in inventory systems, inboxes and shared drives.",
  story: {
    setting: "The integration desk. Four systems, three AI apps, one overworked engineer.",
    lines: [
      { speaker: "maya", text: "Atlas, how many conveyor belts do we have in stock?" },
      { speaker: "atlas", text: "I can't see Nova's inventory system, so I can't answer that reliably." },
      { speaker: "alex", text: "I could write a custom connector… for every app and every system. Or we use one standard." },
      { speaker: "narrator", text: "Alex asks you to connect Atlas to the business." },
    ],
  },
  atlas: { level: 7, capability: "Discovers and uses external tools and data through a standard protocol." },
  learningOutcome:
    "MCP provides a standardised way to connect AI applications with external capabilities and information.",
  reflection: "How many of your tools need their own login, export or copy-paste to talk to each other?",
  onward: "Atlas can reach Nova's systems. But Maya keeps explaining the same procedures. The Skills Library awaits.",
  stamp: { label: "Connection Hub", motto: "One protocol, many connections" },
  exhibits: [
    draftExhibit("g07", 1, "universal-connector", "The Universal Connector", "Twelve cables, or seven?"),
    draftExhibit("g07", 2, "follow-the-signal", "Follow the Signal", "Trace one question through the protocol."),
    draftExhibit("g07", 3, "three-doors", "Three Doors", "Tools, resources and prompts — who opens which door?"),
    draftExhibit("g07", 4, "connection-inspector", "The Connection Inspector", "Test the connection before you trust it."),
  ],
};
