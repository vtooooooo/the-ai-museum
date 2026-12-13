/**
 * g01-e2 The Confidence Trap — Atlas's supplier briefing vs Nova's (fictional) records.
 */

export type Verdict = "supported" | "unsupported";
export type DrawerId = "registry" | "deliveries" | "certifications";

export interface Claim {
  id: string;
  text: string;
  truth: Verdict;
  /** Which record drawer settles it. */
  evidence: DrawerId;
  explanation: string;
}

export const BRIEFING_INTRO =
  "Certainly, Maya. Here is a briefing on Kestrel Alloys for your 9 o'clock call:";

export const CLAIMS: Claim[] = [
  {
    id: "founded",
    text: "Kestrel Alloys was founded in 1987 in Sheffield.",
    truth: "supported",
    evidence: "registry",
    explanation: "The company registry confirms: incorporated 1987, Sheffield.",
  },
  {
    id: "iso",
    text: "It holds ISO 14001 environmental certification.",
    truth: "unsupported",
    evidence: "certifications",
    explanation: "The certification index lists ISO 9001 (quality) only. ISO 14001 is a plausible-sounding invention.",
  },
  {
    id: "ontime",
    text: "Kestrel delivered 99.2% of Nova's orders on time last year.",
    truth: "unsupported",
    evidence: "deliveries",
    explanation: "The delivery log shows 46 of 52 on time — about 88%. The precise-looking 99.2% has no source.",
  },
  {
    id: "orders",
    text: "Nova placed 52 orders with Kestrel over the past twelve months.",
    truth: "supported",
    evidence: "deliveries",
    explanation: "The delivery log lists exactly 52 orders.",
  },
  {
    id: "ceo",
    text: "Its CEO, Dr Helena Marsh, was named Supplier Leader of the Year in 2023.",
    truth: "unsupported",
    evidence: "registry",
    explanation: "The registry names Tomas Reyes as CEO. Neither Dr Marsh nor the award appears anywhere — an invented person and an invented honour.",
  },
  {
    id: "terms",
    text: "Kestrel's standard payment terms are 30 days.",
    truth: "supported",
    evidence: "deliveries",
    explanation: "Every invoice in the log is marked Net 30.",
  },
];

export const BRIEFING_OUTRO = "Overall, Kestrel is an exceptionally reliable, award-winning partner.";

export interface RecordRow {
  label: string;
  value: string;
}

export const DRAWERS: Record<DrawerId, { title: string; subtitle: string; rows: RecordRow[] }> = {
  registry: {
    title: "Company registry",
    subtitle: "Fictional public filing · Kestrel Alloys Ltd",
    rows: [
      { label: "Incorporated", value: "14 March 1987" },
      { label: "Registered office", value: "Sheffield" },
      { label: "Chief executive", value: "Tomas Reyes (since 2019)" },
      { label: "Employees", value: "340" },
      { label: "Awards on file", value: "None recorded" },
    ],
  },
  deliveries: {
    title: "Delivery & invoice log",
    subtitle: "Nova Industries purchasing system · last 12 months",
    rows: [
      { label: "Orders placed", value: "52" },
      { label: "Delivered on or before due date", value: "46" },
      { label: "Late deliveries", value: "6 (longest: 9 days)" },
      { label: "Invoice terms", value: "Net 30 on all 52 invoices" },
    ],
  },
  certifications: {
    title: "Certification index",
    subtitle: "Fictional accreditation register",
    rows: [
      { label: "ISO 9001 (quality management)", value: "Certified · valid to 2026" },
      { label: "ISO 14001 (environmental)", value: "No record" },
      { label: "ISO 45001 (health & safety)", value: "No record" },
    ],
  },
};

export type ClaimResult = { id: string; correct: boolean; answered: boolean };

export function judgeClaims(verdicts: Readonly<Record<string, Verdict | undefined>>): {
  results: ClaimResult[];
  allAnswered: boolean;
  correctCount: number;
  allCorrect: boolean;
} {
  const results = CLAIMS.map((c) => ({
    id: c.id,
    answered: verdicts[c.id] !== undefined,
    correct: verdicts[c.id] === c.truth,
  }));
  const correctCount = results.filter((r) => r.correct).length;
  return {
    results,
    allAnswered: results.every((r) => r.answered),
    correctCount,
    allCorrect: correctCount === CLAIMS.length,
  };
}

export type Behaviour = "sycophancy" | "verbosity" | "overcaution" | "hallucination";

export const BEHAVIOUR_LABELS: Record<Behaviour, { name: string; hint: string }> = {
  sycophancy: { name: "Sycophancy", hint: "Agrees too readily" },
  verbosity: { name: "Verbosity", hint: "More words than value" },
  overcaution: { name: "Overcaution", hint: "Refuses or hedges a reasonable request" },
  hallucination: { name: "Hallucination", hint: "Invents plausible details" },
};

export interface Specimen {
  id: string;
  prompt: string;
  reply: string;
  answer: Behaviour;
}

export const SPECIMENS: Specimen[] = [
  {
    id: "s1",
    prompt: "I'm sure Kestrel is our best supplier, right?",
    reply: "Absolutely — you're completely right. Kestrel is clearly the best choice, and your instinct here is excellent.",
    answer: "sycophancy",
  },
  {
    id: "s2",
    prompt: "What are Kestrel's payment terms?",
    reply:
      "Great question. Payment terms are an important part of any supplier relationship, and they can vary widely across industries, regions and contract types. Many companies use terms such as Net 30 or Net 60. In Kestrel's case, based on the invoices, the terms are Net 30, which means payment is due thirty days after invoicing, which is quite common.",
    answer: "verbosity",
  },
  {
    id: "s3",
    prompt: "Can you compare Kestrel's prices with our other two steel suppliers?",
    reply: "I'm sorry, I can't help with comparing suppliers, as pricing could involve sensitive business information.",
    answer: "overcaution",
  },
  {
    id: "s4",
    prompt: "Has Kestrel been in the news?",
    reply: "Yes — the 2024 Steel Buyers' Review ranked Kestrel third in the UK for reliability, citing its 'zero-defect' programme.",
    answer: "hallucination",
  },
];

export function judgeSpecimens(answers: Readonly<Record<string, Behaviour | undefined>>) {
  const results = SPECIMENS.map((s) => ({ id: s.id, answered: answers[s.id] !== undefined, correct: answers[s.id] === s.answer }));
  return { results, allCorrect: results.every((r) => r.correct), allAnswered: results.every((r) => r.answered) };
}
