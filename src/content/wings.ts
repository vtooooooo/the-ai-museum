import type { Wing, WingId } from "./types";

export const WINGS: readonly Wing[] = [
  {
    id: "discovery",
    numeral: "I",
    name: "Discovery",
    theme: "Understanding AI and collaborating with it responsibly.",
    description:
      "Meet a prediction machine that sounds certain even when it is wrong, and learn where human judgment belongs.",
    accent: "#E0915F",
    galleries: ["g01", "g02"],
  },
  {
    id: "technology",
    numeral: "II",
    name: "Technology",
    theme: "Understanding the technology behind AI applications.",
    description:
      "Step behind the chat window: requests, engines, platforms, tools and the loop that turns a model into an agent.",
    accent: "#6F96F0",
    galleries: ["g03", "g04"],
  },
  {
    id: "engineering",
    numeral: "III",
    name: "Engineering",
    theme: "Building and supervising AI-powered systems.",
    description:
      "Work alongside an AI coding agent — plan, permit, review, verify — and see why autonomy demands stronger checks.",
    accent: "#3CC4B0",
    galleries: ["g05", "g06"],
  },
  {
    id: "connection",
    numeral: "IV",
    name: "Connection",
    theme: "Connecting AI with external systems and reusable knowledge.",
    description:
      "Wire AI into the systems a business already runs, and turn hard-won know-how into reusable skills.",
    accent: "#A98CF2",
    galleries: ["g07", "g08"],
  },
  {
    id: "transformation",
    numeral: "V",
    name: "Transformation",
    theme: "Turning AI capabilities into organizational value.",
    description:
      "Choose the right problem, prove the value honestly, and help a whole organisation change how it works.",
    accent: "#E8AC48",
    galleries: ["g09", "g10"],
  },
] as const;

export const WING_BY_ID: Record<WingId, Wing> = Object.fromEntries(WINGS.map((w) => [w.id, w])) as Record<
  WingId,
  Wing
>;
