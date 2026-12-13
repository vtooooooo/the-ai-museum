/**
 * g09-e3 Prove the Value — a transparent ROI scorecard. Every figure is fictional.
 * Each category starts as an ASSUMPTION; "measuring" replaces it with pilot data.
 */

export type Category = "productivity" | "quality" | "adoption" | "sentiment";

export const CATEGORIES: Record<Category, { name: string; measure: string }> = {
  productivity: { name: "Developer productivity", measure: "Hours per migrated module, before and after" },
  quality: { name: "Code quality", measure: "Escaped defects per month" },
  adoption: { name: "Usage & adoption", measure: "Weekly active users out of licensed seats" },
  sentiment: { name: "Developer sentiment", measure: "Survey score, 1–5" },
};

export interface Inputs {
  hoursBefore: number;
  hoursAfter: number;
  defectsBefore: number;
  defectsAfter: number;
  activeUsers: number;
  sentimentBefore: number;
  sentimentAfter: number;
}

/** Fixed fictional constants used in the formulas. */
export const CONSTANTS = {
  modulesPerMonth: 60,
  hourlyCost: 85,
  costPerDefect: 1_200,
  seats: 18,
  seatCostPerMonth: 120,
  /** Training, champions' time, admin and support for the pilot cohort. */
  enablementPerMonth: 6_000,
};

export const ASSUMED: Inputs = {
  hoursBefore: 10,
  hoursAfter: 3,
  defectsBefore: 14,
  defectsAfter: 4,
  activeUsers: 18,
  sentimentBefore: 3.0,
  sentimentAfter: 4.8,
};

export const MEASURED: Inputs = {
  hoursBefore: 10,
  hoursAfter: 6.5,
  defectsBefore: 14,
  defectsAfter: 11,
  activeUsers: 15,
  sentimentBefore: 3.1,
  sentimentAfter: 3.9,
};

const FIELDS: Record<Category, Array<keyof Inputs>> = {
  productivity: ["hoursBefore", "hoursAfter"],
  quality: ["defectsBefore", "defectsAfter"],
  adoption: ["activeUsers"],
  sentiment: ["sentimentBefore", "sentimentAfter"],
};

export function inputsFor(measured: ReadonlySet<Category> | readonly Category[], assumed: Inputs = ASSUMED): Inputs {
  const set = new Set(measured);
  const out = { ...assumed };
  for (const c of Object.keys(FIELDS) as Category[]) {
    if (set.has(c)) for (const f of FIELDS[c]) out[f] = MEASURED[f];
  }
  return out;
}

export interface Scorecard {
  hoursSaved: number;
  productivityValue: number;
  qualityValue: number;
  monthlyValue: number;
  monthlyCost: number;
  roiPercent: number;
  adoptionRate: number;
  sentimentChange: number;
}

const round = (n: number) => Math.round(n);

export function score(i: Inputs): Scorecard {
  const c = CONSTANTS;
  const adoptionRate = Math.max(0, Math.min(1, i.activeUsers / c.seats));
  // Productivity value only counts for people actually using the tool.
  const hoursSaved = Math.max(0, i.hoursBefore - i.hoursAfter) * c.modulesPerMonth * adoptionRate;
  const productivityValue = hoursSaved * c.hourlyCost;
  const qualityValue = Math.max(0, i.defectsBefore - i.defectsAfter) * c.costPerDefect;
  const monthlyValue = productivityValue + qualityValue;
  const monthlyCost = c.seats * c.seatCostPerMonth + c.enablementPerMonth;
  return {
    hoursSaved: round(hoursSaved),
    productivityValue: round(productivityValue),
    qualityValue: round(qualityValue),
    monthlyValue: round(monthlyValue),
    monthlyCost,
    roiPercent: round(((monthlyValue - monthlyCost) / monthlyCost) * 100),
    adoptionRate: Math.round(adoptionRate * 100),
    sentimentChange: Math.round((i.sentimentAfter - i.sentimentBefore) * 10) / 10,
  };
}

export function evidenceStrength(measured: readonly Category[]): number {
  return Math.round((new Set(measured).size / 4) * 100);
}

export const FORMULAS = [
  "adoption rate = active users ÷ seats",
  "hours saved / month = (hours before − hours after) × modules per month × adoption rate",
  "productivity value = hours saved × hourly cost",
  "quality value = (defects before − defects after) × cost per defect",
  "monthly cost = seats × seat cost + enablement & support",
  "ROI % = (productivity value + quality value − monthly cost) ÷ monthly cost × 100",
];

export function isRoiComplete(measured: readonly Category[], formulaViewed: boolean): boolean {
  return new Set(measured).size === 4 && formulaViewed;
}
