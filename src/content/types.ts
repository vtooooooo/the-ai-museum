/**
 * Typed content model for The AI Museum.
 * Content is data: pages, the map, the passport and tests are generated from it.
 */

export type WingId = "discovery" | "technology" | "engineering" | "connection" | "transformation";

export const GALLERY_IDS = ["g01", "g02", "g03", "g04", "g05", "g06", "g07", "g08", "g09", "g10"] as const;
export type GalleryId = (typeof GALLERY_IDS)[number];

export type ExhibitNumber = 1 | 2 | 3 | 4;
export type ExhibitId = `${GalleryId}-e${ExhibitNumber}`;

export type CharacterId = "maya" | "alex" | "sarah" | "atlas" | "visitor" | "narrator";

/** Concept IDs from docs/CONTENT_COVERAGE.md, e.g. "c1.tokens". */
export type ConceptId = `c${number}.${string}`;

export type MotifId =
  | "constellation"
  | "overlap"
  | "gears"
  | "orbit"
  | "drafting"
  | "radar"
  | "switchboard"
  | "shelves"
  | "steps"
  | "horizon";

export interface Wing {
  id: WingId;
  numeral: "I" | "II" | "III" | "IV" | "V";
  name: string;
  theme: string;
  description: string;
  /** CSS colour for wing-level accents. */
  accent: string;
  galleries: readonly [GalleryId, GalleryId];
}

export interface Character {
  id: Exclude<CharacterId, "visitor" | "narrator">;
  name: string;
  role: string;
  description: string;
  /** How they are introduced the first time they speak in a scene (galleries can be visited in any order). */
  intro: string;
  accent: string;
}

export interface StoryLine {
  speaker: CharacterId;
  text: string;
}

export interface Term {
  term: string;
  definition: string;
}

export interface ExhibitMeta {
  id: ExhibitId;
  galleryId: GalleryId;
  number: ExhibitNumber;
  slug: string;
  title: string;
  /** One evocative line shown on the exhibit path. */
  kicker: string;
  /** The visitor's task, in plain language. */
  objective: string;
  /** Interaction mechanism, e.g. "Evidence inspection". */
  mechanic: string;
  learningObjectives: string[];
  /** Human-readable completion criteria; enforced in the exhibit's sim module. */
  completionCriteria: string;
  sourceConcepts: ConceptId[];
  /** Shown after the visitor has experienced the concept. */
  revelation: { title: string; body: string[] };
  /** Optional technical layer for curious visitors. */
  deeper: Term[];
  reflection: string;
  takeaway: string;
  /** Product-specific details that must be verified before publication. */
  verify?: string[];
}

export interface Gallery {
  id: GalleryId;
  number: number;
  slug: string;
  wingId: WingId;
  title: string;
  /** Short atmospheric subtitle. */
  atmosphere: string;
  /** Course this gallery draws on. */
  source: string;
  accent: string;
  motif: MotifId;
  /** Arrival line under the title. */
  arrival: string;
  story: { setting: string; lines: StoryLine[] };
  /** Atlas capability level 1–10 and what it can now do. */
  atlas: { level: number; capability: string };
  learningOutcome: string;
  reflection: string;
  /** How the story continues into the next gallery. */
  onward: string;
  stamp: { label: string; motto: string };
  exhibits: readonly [ExhibitMeta, ExhibitMeta, ExhibitMeta, ExhibitMeta];
}
