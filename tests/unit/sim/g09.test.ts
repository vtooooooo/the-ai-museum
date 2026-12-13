import { describe, expect, it } from "vitest";
import * as O from "@/sim/g09/opportunity";
import * as P from "@/sim/g09/pilot";
import * as R from "@/sim/g09/roi";
import * as H from "@/sim/g09/handoff";

describe("g09-e1 find the opportunity", () => {
  it("has six use cases and exactly two qualified pilots", () => {
    expect(O.USE_CASES).toHaveLength(6);
    expect(O.USE_CASES.filter((u) => O.isQualified(u.id)).map((u) => u.id)).toEqual(["cobol", "tests"]);
  });
  it("explains why candidates fail", () => {
    expect(O.weakCriteria("docs")).toEqual(["readiness"]);
    expect(O.weakCriteria("portal")).toEqual(["measurability", "readiness"]);
    expect(O.isQualified("autocomplete")).toBe(false);
  });
  it("completion needs correct classification and a qualified pilot", () => {
    const correct = Object.fromEntries(O.USE_CASES.map((u) => [u.id, u.gain]));
    expect(O.judgeGains(correct).allCorrect).toBe(true);
    expect(O.judgeGains({ ...correct, chatbot: "structural" }).correctCount).toBe(5);
    expect(O.isOpportunityComplete(true, "cobol")).toBe(true);
    expect(O.isOpportunityComplete(true, "portal")).toBe(false);
    expect(O.isOpportunityComplete(false, "cobol")).toBe(false);
  });
});

const HEALTHY: P.PilotConfig = {
  cohort: 16,
  ownership: "owners",
  scope: "one",
  duration: "30",
  baseline: true,
  threshold: "measurable",
  assessmentDate: true,
  accessApproved: true,
};

describe("g09-e2 design the pilot", () => {
  it("the default configuration is unhealthy with several bad events", () => {
    expect(P.isHealthy(P.DEFAULT_CONFIG)).toBe(false);
    expect(P.simulate(P.DEFAULT_CONFIG).filter((e) => e.severity === "bad").length).toBeGreaterThanOrEqual(5);
  });
  it("a healthy configuration runs clean through day 30 with an expected dip", () => {
    const ev = P.simulate(HEALTHY);
    expect(P.isHealthy(HEALTHY)).toBe(true);
    expect(ev.some((e) => e.severity === "expected")).toBe(true);
    expect(ev.at(-1)?.phase).toBe("day30");
    expect(P.healthChecks(HEALTHY).every((h) => h.ok)).toBe(true);
  });
  it("each single deviation makes the pilot unhealthy", () => {
    const deviations: Array<Partial<P.PilotConfig>> = [
      { cohort: 10 },
      { ownership: "volunteers" },
      { scope: "three" },
      { duration: "14" },
      { duration: "open" },
      { baseline: false },
      { threshold: "vague" },
      { assessmentDate: false },
      { accessApproved: false },
    ];
    for (const d of deviations) expect(P.isHealthy({ ...HEALTHY, ...d })).toBe(false);
  });
  it("cohort guidance is the course's 15", () => {
    expect(P.COURSE_COHORT_GUIDANCE).toBe(15);
    expect(P.isHealthy({ ...HEALTHY, cohort: 15 })).toBe(true);
  });
});

describe("g09-e3 prove the value", () => {
  it("assumed inputs inflate ROI versus measured", () => {
    const assumed = R.score(R.ASSUMED);
    const measured = R.score(R.MEASURED);
    expect(assumed.roiPercent).toBeGreaterThan(measured.roiPercent);
    expect(measured.roiPercent).toBeGreaterThan(0);
  });
  it("computes the measured scorecard from the visible formulas", () => {
    const s = R.score(R.MEASURED);
    expect(s.adoptionRate).toBe(83);
    expect(s.hoursSaved).toBe(175);
    expect(s.productivityValue).toBe(14875);
    expect(s.qualityValue).toBe(3600);
    expect(s.monthlyCost).toBe(8160); // 18 seats × £120 + £6,000 enablement & support
    expect(s.roiPercent).toBe(Math.round(((14875 + 3600 - 8160) / 8160) * 100));
    expect(s.sentimentChange).toBe(0.8);
  });
  it("measuring replaces only that category's inputs", () => {
    const i = R.inputsFor(["quality"]);
    expect(i.defectsAfter).toBe(R.MEASURED.defectsAfter);
    expect(i.hoursAfter).toBe(R.ASSUMED.hoursAfter);
    expect(R.inputsFor(["productivity"], { ...R.ASSUMED, hoursAfter: 1 }).hoursAfter).toBe(6.5);
  });
  it("evidence strength and completion", () => {
    expect(R.evidenceStrength([])).toBe(0);
    expect(R.evidenceStrength(["quality", "quality"])).toBe(25);
    expect(R.isRoiComplete(["productivity", "quality", "adoption", "sentiment"], true)).toBe(true);
    expect(R.isRoiComplete(["productivity", "quality", "adoption", "sentiment"], false)).toBe(false);
    expect(R.isRoiComplete(["productivity", "quality", "adoption"], true)).toBe(false);
  });
});

describe("g09-e4 handoff challenge", () => {
  const ESSENTIALS = H.KIT.filter((k) => k.essential).map((k) => k.id);
  it("an empty kit shows every essential failure; decoys add failures", () => {
    expect(H.failuresFor([])).toHaveLength(ESSENTIALS.length);
    expect(H.failuresFor(ESSENTIALS)).toHaveLength(0);
    expect(H.failuresFor([...ESSENTIALS, "phone"]).map((f) => f.id)).toEqual(["phone"]);
  });
  it("failures are ordered by month", () => {
    const months = H.failuresFor([]).map((f) => f.month);
    expect([...months].sort((a, b) => a - b)).toEqual(months);
  });
  it("the plan pack has exactly four parts", () => {
    expect(H.judgePack(["qualification", "pilot", "scorecard", "champion"]).correct).toBe(true);
    expect(H.judgePack(["qualification", "pilot", "scorecard", "champion", "hype"]).extra).toEqual(["hype"]);
    expect(H.judgePack(["qualification"]).missing).toHaveLength(3);
  });
  it("completion needs a clean simulated kit and the pack", () => {
    expect(H.isHandoffComplete(ESSENTIALS, true)).toBe(true);
    expect(H.isHandoffComplete(null, true)).toBe(false);
    expect(H.isHandoffComplete(ESSENTIALS.slice(1), true)).toBe(false);
  });
});
