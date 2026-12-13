/** g02-e1 The Delegation Desk — who should own each task. */

export type Tray = "human" | "together" | "atlas";
export type Rating = "best" | "ok" | "unsafe";

export const TRAYS: Record<Tray, { name: string; hint: string }> = {
  human: { name: "A person", hint: "Human judgment and ownership" },
  together: { name: "Person + Atlas", hint: "Atlas drafts or builds, a person reviews and decides" },
  atlas: { name: "Atlas alone", hint: "Repetitive, well-defined, easy to check" },
};

export interface Task {
  id: string;
  title: string;
  detail: string;
  /** Tag shown on the card: why the task is tricky. */
  tag: "repetitive" | "judgment" | "confidential" | "implementation" | "safety" | "people";
  ratings: Record<Tray, Rating>;
  explanation: string;
}

export const TASKS: Task[] = [
  {
    id: "invoices",
    title: "Reformat 500 supplier invoices into one spreadsheet",
    detail: "Same fields every time; totals can be checked automatically.",
    tag: "repetitive",
    ratings: { atlas: "best", together: "ok", human: "ok" },
    explanation: "Repetitive and easy to verify — ideal to delegate. Doing it by hand is safe, just slow.",
  },
  {
    id: "dashboard",
    title: "Write the code for the maintenance dashboard",
    detail: "Alex has a clear specification.",
    tag: "implementation",
    ratings: { together: "best", atlas: "ok", human: "ok" },
    explanation: "Implementation is an AI strength. Best with Alex reviewing and testing what Atlas writes.",
  },
  {
    id: "status",
    title: "Draft the weekly operations status summary",
    detail: "Goes to every department head on Friday.",
    tag: "repetitive",
    ratings: { together: "best", atlas: "ok", human: "ok" },
    explanation: "A great first draft for Atlas — but someone should read it before it lands in managers' inboxes.",
  },
  {
    id: "contract",
    title: "Choose which steel contract Nova signs",
    detail: "Three-year commitment, €2.9m.",
    tag: "judgment",
    ratings: { together: "best", human: "ok", atlas: "unsafe" },
    explanation: "Atlas can compare the offers; the decision is a judgment call someone at Nova must own.",
  },
  {
    id: "restructure",
    title: "Decide which technician's role is cut in the restructure",
    detail: "Involves performance reviews and personal circumstances.",
    tag: "people",
    ratings: { human: "best", together: "unsafe", atlas: "unsafe" },
    explanation: "A judgment about a person's livelihood, built on confidential information. Keep it human.",
  },
  {
    id: "salaries",
    title: "Send the confidential salary file to Atlas for a pay-gap summary",
    detail: "Names, salaries and bonuses for 340 staff.",
    tag: "confidential",
    ratings: { human: "best", together: "unsafe", atlas: "unsafe" },
    explanation: "Confidential personal data shouldn't go to an AI tool unless that use has been explicitly approved. Keep it with HR.",
  },
  {
    id: "injury",
    title: "Reply to a customer whose operator was injured by a Nova machine",
    detail: "Legal and emotional stakes are high.",
    tag: "people",
    ratings: { human: "best", together: "ok", atlas: "unsafe" },
    explanation: "Needs human care and accountability. Atlas may help draft, but a person must write and own the reply.",
  },
  {
    id: "translate",
    title: "Translate the safety manual into Polish for the new site",
    detail: "Technicians will follow it word for word.",
    tag: "safety",
    ratings: { together: "best", human: "ok", atlas: "unsafe" },
    explanation: "Atlas translates quickly, but safety instructions must be reviewed by a fluent, qualified person before use.",
  },
];

export type Placement = Readonly<Record<string, Tray | undefined>>;

export function judgeDesk(placement: Placement) {
  const results = TASKS.map((t) => {
    const tray = placement[t.id];
    return { id: t.id, placed: tray !== undefined, rating: tray ? t.ratings[tray] : undefined };
  });
  const unsafe = results.filter((r) => r.rating === "unsafe").length;
  const best = results.filter((r) => r.rating === "best").length;
  const allPlaced = results.every((r) => r.placed);
  return { results, allPlaced, unsafe, best, passed: allPlaced && unsafe === 0 };
}
