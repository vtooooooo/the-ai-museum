import type { Character, CharacterId } from "./types";

export const CHARACTERS: Record<Character["id"], Character> = {
  maya: {
    id: "maya",
    name: "Maya",
    role: "Operations Manager",
    description: "Curious, practical, not technical. Wants her team's everyday work to run better.",
    intro: "Nova's operations manager",
    accent: "#E0915F",
  },
  alex: {
    id: "alex",
    name: "Alex",
    role: "Software Engineer",
    description: "A capable builder learning to collaborate with — and supervise — autonomous AI systems.",
    intro: "Nova's software engineer",
    accent: "#3CC4B0",
  },
  sarah: {
    id: "sarah",
    name: "Sarah",
    role: "Chief Executive",
    description: "Responsible for strategy, value, governance and bringing the whole company along.",
    intro: "Nova's chief executive",
    accent: "#DCC06A",
  },
  atlas: {
    id: "atlas",
    name: "Atlas",
    role: "AI companion (fictional)",
    description:
      "A fictional AI assistant whose capabilities grow through the museum. Useful, fallible, not conscious and not human.",
    intro: "Nova's AI system · fictional, not conscious",
    accent: "#CBAA6F",
  },
};

export function speakerName(id: CharacterId): string {
  if (id === "visitor") return "You";
  if (id === "narrator") return "";
  return CHARACTERS[id].name;
}
