/**
 * Typed content model for The AI Museum — "A Day in Your Life".
 * Content is data: pages, the map, the passport and tests are generated from it.
 */

export type WingId = "discovery" | "technology" | "engineering" | "connection" | "transformation";

export const GALLERY_IDS = ["g01", "g02", "g03", "g04", "g05", "g06", "g07", "g08", "g09", "g10"] as const;
export type GalleryId = (typeof GALLERY_IDS)[number];

export type ExhibitNumber = 1 | 2 | 3 | 4;
export type ExhibitId = `${GalleryId}-e${ExhibitNumber}`;

/** Concept IDs from docs/CONTENT_COVERAGE.md, e.g. "c1.tokens". */
export type ConceptId = `c${number}.${string}`;

export type MotifId = "sunrise" | "pulse" | "shirt" | "cup" | "laptop" | "wrench" | "road" | "pot" | "dice" | "moon";

export interface Wing {
  id: WingId;
  numeral: "I" | "II" | "III" | "IV" | "V";
  name: string;
  /** One short line. */
  theme: string;
  /** CSS colour for wing-level accents. */
  accent: string;
  galleries: readonly [GalleryId, GalleryId];
}

export interface Exhibit {
  id: ExhibitId;
  galleryId: GalleryId;
  number: ExhibitNumber;
  slug: string;
  /** Short, self-explanatory title. */
  title: string;
  /** One short instruction, only when the title isn't enough. */
  prompt?: string;
  /** True when the exhibit shows simulated AI responses: it carries the simulation label. */
  ai?: boolean;
  /** One or two short sentences. Wrap the AI term in *asterisks*. */
  learn: string;
  /** Optional deeper explanation, only where it adds real depth. */
  deeper?: string[];
  /** The deeper text mentions product details taught in the course: show the "as taught" label. */
  courseDetail?: boolean;
  /** Coverage-matrix concepts this exhibit teaches (including its deeper text). */
  concepts: ConceptId[];
}

export interface Gallery {
  id: GalleryId;
  number: number;
  slug: string;
  wingId: WingId;
  /** Time of day, e.g. "6:00 AM". */
  time: string;
  title: string;
  /** One sentence, second person: "You wake up…" */
  scene: string;
  /** The gallery's shared everyday goal. */
  goal: string;
  /** Course this gallery draws on. */
  source: string;
  accent: string;
  motif: MotifId;
  badge: { name: string };
  /** What the visitor discovered, shown with the badge. One or two short sentences. */
  summary: string;
  exhibits: readonly [Exhibit, Exhibit, Exhibit, Exhibit];
}
