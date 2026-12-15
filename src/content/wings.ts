import type { Wing, WingId } from "./types";

export const WINGS: readonly Wing[] = [
  { id: "discovery", numeral: "I", name: "Discovery", theme: "What AI is, and how to work with it.", accent: "#E0915F", galleries: ["g01", "g02"] },
  { id: "technology", numeral: "II", name: "Technology", theme: "How AI models and agents work.", accent: "#6F96F0", galleries: ["g03", "g04"] },
  { id: "engineering", numeral: "III", name: "Engineering", theme: "Building things with AI, safely.", accent: "#3CC4B0", galleries: ["g05", "g06"] },
  { id: "connection", numeral: "IV", name: "Connection", theme: "Connecting AI to tools and know-how.", accent: "#A98CF2", galleries: ["g07", "g08"] },
  { id: "transformation", numeral: "V", name: "Transformation", theme: "Making AI truly useful, responsibly.", accent: "#E8AC48", galleries: ["g09", "g10"] },
] as const;

export const WING_BY_ID: Record<WingId, Wing> = Object.fromEntries(WINGS.map((w) => [w.id, w])) as Record<WingId, Wing>;
