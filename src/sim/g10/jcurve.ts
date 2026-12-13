/**
 * g10-e2 The Productivity J-Curve — an ILLUSTRATIVE, deterministic model (not measured data).
 * Productivity dips while people learn and redesign work; whether and how fast it recovers
 * depends on support. With too little support it plateaus below the baseline.
 */

export interface Levers {
  training: number; // 0–100
  leadership: number;
  safety: number; // psychological safety / room to experiment
  enablement: number; // champions, office hours, support
}

export const BASELINE = 100;
export const MONTHS = 18;

export function supportIndex(l: Levers): number {
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  return (0.3 * clamp(l.training) + 0.25 * clamp(l.leadership) + 0.25 * clamp(l.safety) + 0.2 * clamp(l.enablement)) / 100;
}

export function parameters(l: Levers) {
  const s = supportIndex(l);
  return {
    dip: 12 + 14 * (1 - s),
    troughMonth: 2 + 2 * (1 - s),
    gain: 60 * s - 15,
    tau: 3 + 4 * (1 - s),
  };
}

export function productivityAt(l: Levers, month: number): number {
  const { dip, troughMonth, gain, tau } = parameters(l);
  if (month <= troughMonth) return BASELINE - dip * (month / troughMonth);
  const t = month - troughMonth;
  return BASELINE - dip + (dip + gain) * (1 - Math.exp(-t / tau));
}

export function curve(l: Levers, steps = 72): Array<{ month: number; value: number }> {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const month = (i / steps) * MONTHS;
    return { month, value: productivityAt(l, month) };
  });
}

export type Outcome = "recovers" | "plateau-below";

export interface Summary {
  outcome: Outcome;
  trough: number;
  troughMonth: number;
  breakEvenMonth: number | null;
  final: number;
}

export function summarise(l: Levers): Summary {
  const { dip, troughMonth } = parameters(l);
  const final = productivityAt(l, MONTHS);
  let breakEvenMonth: number | null = null;
  for (let m = Math.ceil(troughMonth * 4) / 4; m <= MONTHS; m += 0.25) {
    if (productivityAt(l, m) >= BASELINE) {
      breakEvenMonth = Math.round(m * 4) / 4;
      break;
    }
  }
  return {
    outcome: final > BASELINE ? "recovers" : "plateau-below",
    trough: BASELINE - dip,
    troughMonth,
    breakEvenMonth,
    final,
  };
}
