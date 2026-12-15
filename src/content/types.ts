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

/* ---------- Activities: one focused interaction per exhibit ---------- */

/** best = the answer we hope for; ok = reasonable; no = not a good fit. Never "you failed". */
export type Verdict = "best" | "ok" | "no";

export interface ChoiceOption {
  id: string;
  label: string;
  verdict: Verdict;
  /** One short sentence shown after choosing. */
  feedback: string;
}

/** Pick one answer. `text` may contain "___" for a sentence to complete. */
export interface ChooseActivity {
  kind: "choose";
  text?: string;
  options: ChoiceOption[];
  /** "pair" shows two options side by side, e.g. comparing two answers. */
  layout?: "list" | "pair";
}

/** Pick every item that applies, then check. */
export interface PickManyActivity {
  kind: "pickMany";
  items: { id: string; label: string; correct: boolean; feedback?: string }[];
}

/** Put the steps in order. `steps` is the correct order; `start` is how they are first shown. */
export interface OrderActivity {
  kind: "order";
  steps: { id: string; label: string }[];
  start: string[];
}

/** Put each item in the right group. */
export interface SortActivity {
  kind: "sort";
  groups: { id: string; label: string }[];
  items: { id: string; label: string; group: string }[];
}

/** Connect each thing on the left with its partner on the right. `right` is the display order. */
export interface MatchActivity {
  kind: "match";
  pairs: { id: string; left: string; right: string }[];
  right: string[];
}

/** Tap the mistake in a short text. */
export interface SpotActivity {
  kind: "spot";
  parts: { id: string; text: string; mistake?: boolean; feedback?: string }[];
}

/** Choose a setting and see what happens. */
export interface ScaleActivity {
  kind: "scale";
  stops: { id: string; label: string; outcome: string; verdict: Verdict }[];
}

/** A few small choices in a row. */
export interface StepsActivity {
  kind: "steps";
  rounds: { text: string; options: ChoiceOption[] }[];
}

export type Activity =
  | ChooseActivity
  | PickManyActivity
  | OrderActivity
  | SortActivity
  | MatchActivity
  | SpotActivity
  | ScaleActivity
  | StepsActivity;

export type ActivityKind = Activity["kind"];

export interface Exhibit {
  id: ExhibitId;
  galleryId: GalleryId;
  number: ExhibitNumber;
  slug: string;
  /** Short, self-explanatory title. */
  title: string;
  /** One short instruction, only when the title isn't enough. */
  prompt?: string;
  activity: Activity;
  /** True when the activity shows AI-written text: it is labelled as an illustration. */
  aiText?: boolean;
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
  /** Course this gallery draws on. */
  source: string;
  accent: string;
  motif: MotifId;
  badge: { name: string };
  /** What the visitor discovered, shown with the badge. One or two short sentences. */
  summary: string;
  exhibits: readonly [Exhibit, Exhibit, Exhibit, Exhibit];
}
