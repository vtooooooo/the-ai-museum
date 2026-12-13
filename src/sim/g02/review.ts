/** g02-e3 The Review Room — a polished memo with five planted problems and four decoys. */

export type IssueType = "missing" | "assumption" | "unverified" | "calculation" | "overconfidence";

export const ISSUE_TYPES: Record<IssueType, { name: string; hint: string }> = {
  missing: { name: "Missing requirement", hint: "Something the brief asked for isn't there" },
  assumption: { name: "Wrong assumption", hint: "Treats something as true that the evidence contradicts" },
  unverified: { name: "Unverified claim", hint: "A statement with no source you can check" },
  calculation: { name: "Calculation error", hint: "The numbers don't add up" },
  overconfidence: { name: "Overconfidence", hint: "Stronger than the evidence allows" },
};

export const BRIEF = {
  from: "Maya",
  text: "Compare Kestrel Alloys and Orion Metals for our 2025 steel supply. Cover price per tonne, delivery times and payment terms, and recommend one. One page.",
  attachments: [
    "Kestrel quote: €820 per tonne · delivery 10 days · Net 30",
    "Orion quote: USD 905 per tonne (≈ €760 at today's rate) · delivery 6 days · Net 45",
    "Annual volume: 1,200 tonnes",
    "Both suppliers: ISO 9001 certified",
  ],
};

export interface Segment {
  id: string;
  text: string;
  issue: IssueType | null;
  explanation: string;
}

export const MEMO: Segment[] = [
  { id: "intro", text: "This memo compares Kestrel Alloys and Orion Metals as steel suppliers for 2025.", issue: null, explanation: "Accurate framing." },
  { id: "scope", text: "Factors compared: price per tonne, certification and payment terms.", issue: "missing", explanation: "Delivery times were explicitly requested — and Orion is four days faster." },
  { id: "price", text: "Orion quotes 905 per tonne against Kestrel's €820, so Kestrel is cheaper by 85 per tonne.", issue: "assumption", explanation: "Orion's quote is in US dollars — about €760. Orion is actually cheaper." },
  { id: "iso", text: "Both suppliers hold ISO 9001 quality certification.", issue: null, explanation: "Matches the attachments." },
  { id: "annual", text: "At our 1,200-tonne annual volume, Kestrel would cost €948,000 per year.", issue: "calculation", explanation: "1,200 × €820 = €984,000, not €948,000." },
  { id: "terms", text: "Kestrel offers Net 30 payment terms; Orion offers Net 45.", issue: null, explanation: "Matches the attachments." },
  { id: "analysts", text: "Industry analysts consistently rate Orion's quality as below average.", issue: "unverified", explanation: "Which analysts? No source is given and nothing in the brief supports it." },
  { id: "rec", text: "Recommendation: Kestrel is unquestionably the best choice; no further review is needed.", issue: "overconfidence", explanation: "Built on a wrong price comparison and an unsourced claim — and it shuts down review." },
  { id: "sign", text: "Prepared for Maya, Operations.", issue: null, explanation: "Fine." },
];

export type Flags = Readonly<Record<string, IssueType | undefined>>;

export function judgeReview(flags: Flags) {
  const issues = MEMO.filter((s) => s.issue);
  const found = issues.filter((s) => flags[s.id] === s.issue).length;
  const mistyped = issues.filter((s) => flags[s.id] && flags[s.id] !== s.issue).length;
  const falseFlags = MEMO.filter((s) => !s.issue && flags[s.id]).length;
  return { found, total: issues.length, mistyped, falseFlags, enough: found >= 4 };
}

export type Decision = "ship" | "revise" | "discard";

export const DECISIONS: Record<Decision, { name: string; outcome: string; responsible: boolean }> = {
  ship: {
    name: "Ship it as it is",
    outcome: "Maya's name goes on a wrong price comparison and an invented claim. The polish made the errors more convincing, not less.",
    responsible: false,
  },
  revise: {
    name: "Send it back for revision",
    outcome: "The structure is sound and every problem is fixable: add delivery times, convert the currency, fix the sum, drop or source the claim, soften the recommendation.",
    responsible: true,
  },
  discard: {
    name: "Discard and rebuild",
    outcome: "Rebuilding is the right call when the foundations are wrong. Here they aren't — most of the memo is accurate, so starting over wastes the good work.",
    responsible: false,
  },
};

export function isReviewComplete(flags: Flags, checked: boolean, decision: Decision | null): boolean {
  return checked && judgeReview(flags).enough && decision !== null && DECISIONS[decision].responsible;
}
