/**
 * g09-e4 The Handoff Challenge — pack the kit; six months later, missing pieces surface as failures.
 */

export interface KitItem {
  id: string;
  label: string;
  essential: boolean;
  /** Failure that appears six months later if this essential item is missing (or if this decoy is packed). */
  failure: string;
  failureName: string;
  month: number;
}

export const KIT: KitItem[] = [
  { id: "docs", label: "Documentation & runbooks", essential: true, failureName: "No self-service", failure: "New teams can't get started without calling you.", month: 1 },
  { id: "skills", label: "Reusable Skills for the core workflows", essential: true, failureName: "Inconsistent results", failure: "Every team re-explains the procedures; results vary.", month: 2 },
  { id: "phone", label: "Your personal mobile number for every question", essential: false, failureName: "Dependency on the FDE", failure: "Everything still routes through you — the client can't operate independently.", month: 1 },
  { id: "roi", label: "ROI evidence pack (baseline vs after)", essential: true, failureName: "Weak business narrative", failure: "At renewal nobody can show what changed; budget stalls.", month: 6 },
  { id: "escalation", label: "Escalation path for blockers", essential: true, failureName: "Stuck blockers", failure: "An access issue sits unresolved for three weeks.", month: 3 },
  { id: "champion", label: "Named internal champion", essential: true, failureName: "Absent champion", failure: "No one onboards new hires; usage quietly drops.", month: 2 },
  { id: "claudemd", label: "CLAUDE.md owner & update schedule", essential: true, failureName: "Outdated CLAUDE.md", failure: "Project instructions go stale; Atlas follows old conventions.", month: 4 },
  { id: "licences", label: "A purchase order for 2,000 more licences", essential: false, failureName: "Shelfware", failure: "Licences bought ahead of any plan sit unused.", month: 4 },
  { id: "office", label: "Office hours & adoption coaching", essential: true, failureName: "Supervised-mode stagnation", failure: "Developers never progress beyond supervised use.", month: 3 },
  { id: "health", label: "Post-engagement health-check dates", essential: true, failureName: "Unnoticed plateau", failure: "Adoption plateaus and nobody notices until renewal.", month: 5 },
];

export function failuresFor(packed: readonly string[]): KitItem[] {
  const set = new Set(packed);
  return KIT.filter((k) => (k.essential ? !set.has(k.id) : set.has(k.id))).sort((a, b) => a.month - b.month);
}

export type PackDocId = "qualification" | "pilot" | "scorecard" | "champion" | "hype" | "prices" | "transcripts";

export const PACK_DOCS: Array<{ id: PackDocId; label: string; part: boolean; detail: string }> = [
  { id: "qualification", label: "Qualification", part: true, detail: "Use case selection and evaluation" },
  { id: "hype", label: "“The Future of AI” keynote slides", part: false, detail: "40 slides on where AI is heading" },
  { id: "pilot", label: "Pilot design", part: true, detail: "Cohort, scope, duration, success criteria" },
  { id: "prices", label: "Vendor price list", part: false, detail: "Next year's licence tiers and discounts" },
  { id: "scorecard", label: "ROI scorecard", part: true, detail: "Baselines, metrics, business outcomes" },
  { id: "transcripts", label: "Every chat transcript from the pilot", part: false, detail: "1,400 conversations, exported" },
  { id: "champion", label: "Champion plan", part: true, detail: "Ownership, documentation, health checks" },
];

export function judgePack(selected: readonly string[]) {
  const set = new Set(selected);
  const missing = PACK_DOCS.filter((d) => d.part && !set.has(d.id)).map((d) => d.id);
  const extra = PACK_DOCS.filter((d) => !d.part && set.has(d.id)).map((d) => d.id);
  return { missing, extra, correct: missing.length === 0 && extra.length === 0 };
}

export function isHandoffComplete(simulatedKit: readonly string[] | null, packCorrect: boolean): boolean {
  return simulatedKit !== null && failuresFor(simulatedKit).length === 0 && packCorrect;
}
