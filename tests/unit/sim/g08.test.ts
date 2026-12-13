import { describe, expect, it } from "vitest";
import * as T from "@/sim/g08/teachOnce";
import * as S from "@/sim/g08/shelves";
import * as E from "@/sim/g08/exchange";
import * as B from "@/sim/g08/broken";

const REPEATED = T.FRAGMENTS.filter((f) => f.repeated).map((f) => f.id);

describe("g08-e1 teach once", () => {
  it("counts repetition across the three months", () => {
    expect(T.repetitionCount("pull")).toBe(3);
    expect(T.repetitionCount("printer")).toBe(1);
  });
  it("only the precise description triggers correctly on all four requests", () => {
    expect(T.runTests("precise").allCorrect).toBe(true);
    expect(T.runTests("vague").allCorrect).toBe(false);
    expect(T.runTests("broad").allCorrect).toBe(false);
    expect(T.runTests("vague").results.filter((r) => !r.correct)).toHaveLength(2);
  });
  it("instructions must contain every repeated step and no one-off remarks", () => {
    expect(T.instructionsVerdict(REPEATED).ok).toBe(true);
    expect(T.instructionsVerdict([...REPEATED, "tom"]).noise).toEqual(["tom"]);
    expect(T.instructionsVerdict(["pull"]).missing).toHaveLength(3);
  });
  it("completion requires a ready skill tested with its current description", () => {
    const d: T.Draft = { name: "supplier-report", description: "precise", fragments: REPEATED };
    expect(T.isTeachOnceComplete(d, "precise")).toBe(true);
    expect(T.isTeachOnceComplete(d, null)).toBe(false);
    expect(T.isTeachOnceComplete({ ...d, name: "helper" }, "precise")).toBe(false);
    expect(T.isTeachOnceComplete({ ...d, description: "broad" }, "broad")).toBe(false);
    expect(T.isTeachOnceComplete({ ...d, description: "precise" }, "vague")).toBe(false);
  });
  it("renders frontmatter in the SKILL.md preview", () => {
    const md = T.skillMarkdown({ name: "supplier-report", description: "vague", fragments: ["pull"] });
    expect(md.startsWith("---\nname: supplier-report\ndescription: Helps with reports.\n---")).toBe(true);
    expect(md).toContain("1. Pull every delivery");
  });
});

const CORRECT: S.Placement = Object.fromEntries(S.VOLUMES.map((v) => [v.id, v.shelf]));

describe("g08-e2 knowledge shelves", () => {
  it("correct shelving keeps SKILL.md under the line guidance", () => {
    expect(S.shelvingVerdict(CORRECT).allCorrect).toBe(true);
    expect(S.skillLines(CORRECT)).toBeLessThan(S.LINE_GUIDANCE);
    expect(S.skillLines({ ...CORRECT, glossary: "skill" })).toBeGreaterThan(S.LINE_GUIDANCE);
  });
  it("loads only what each request needs; scripts contribute output only", () => {
    const report = S.loadFor(CORRECT, "report");
    expect(report.lines.map((l) => l.id)).toEqual(["meta", "steps", "when", "rag", "fetch", "validate", "template"]);
    expect(report.lines.find((l) => l.id === "fetch")?.tokens).toBe(150);
    expect(report.lines.some((l) => l.id === "glossary")).toBe(false);
    const glossary = S.loadFor(CORRECT, "glossary");
    expect(glossary.lines.map((l) => l.id)).toEqual(["meta", "steps", "when", "glossary"]);
    expect(report.total).toBeLessThan(report.everything);
  });
  it("misshelving loads more", () => {
    const bad = S.loadFor({ ...CORRECT, glossary: "skill", fetch: "references" }, "report");
    expect(bad.total).toBeGreaterThan(S.loadFor(CORRECT, "report").total);
    expect(bad.lines.find((l) => l.id === "fetch")?.tokens).toBe(1800);
  });
  it("completion needs correct shelving and both requests", () => {
    expect(S.isShelvesComplete(CORRECT, ["report", "glossary"])).toBe(true);
    expect(S.isShelvesComplete(CORRECT, ["report", "report"])).toBe(false);
    expect(S.isShelvesComplete({ ...CORRECT, logo: "skill" }, ["report", "glossary"])).toBe(false);
  });
});

describe("g08-e3 expertise exchange", () => {
  it("judges placement", () => {
    expect(E.judgePlacement({ tone: "personal", formats: "project", data: "enterprise", pdf: "plugin" }).allCorrect).toBe(true);
    expect(E.judgePlacement({ tone: "project" }).allAnswered).toBe(false);
  });
  it("resolves conflicts by course priority", () => {
    expect(E.winner(["project", "personal", "enterprise"])).toBe("enterprise");
    expect(E.winner(["project", "personal"])).toBe("personal");
    expect(E.winner(["project"])).toBe("project");
    expect(E.winner(["plugin"])).toBeNull();
  });
  it("reviewer only succeeds when preloaded with allowed tools", () => {
    expect(E.runReviewer(false, "allowed").ok).toBe(false);
    expect(E.runReviewer(true, "none").ok).toBe(false);
    expect(E.runReviewer(true, "disallowed").ok).toBe(false);
    expect(E.runReviewer(true, "allowed").ok).toBe(true);
  });
  it("completion requires all three scenarios", () => {
    expect(E.isExchangeComplete({ placementCorrect: true, conflictAnswer: "enterprise", reviewerSucceeded: true })).toBe(true);
    expect(E.isExchangeComplete({ placementCorrect: true, conflictAnswer: "personal", reviewerSucceeded: true })).toBe(false);
    expect(E.isExchangeComplete({ placementCorrect: false, conflictAnswer: "enterprise", reviewerSucceeded: true })).toBe(false);
  });
});

describe("g08-e4 broken skill", () => {
  const ALL: B.Fixes = { yaml: "close", description: "specific", path: "rename", dependency: "declare", permission: "scope" };
  it("each fault has exactly one correct fix", () => {
    for (const f of B.FAULTS) expect(f.options.filter((o) => o.correct)).toHaveLength(1);
  });
  it("testing fails at the first unfixed fault in execution order", () => {
    expect(B.testSkill({}).failedAt).toBe("yaml");
    expect(B.testSkill({ yaml: "close" }).failedAt).toBe("description");
    expect(B.testSkill({ ...ALL, permission: "all" }).failedAt).toBe("permission");
    expect(B.testSkill({ ...ALL, dependency: "ignore" }).failedAt).toBe("dependency");
    expect(B.testSkill(ALL).ok).toBe(true);
  });
  it("file views reflect fixes", () => {
    expect(B.skillFile({})).not.toMatch(/^---$[\s\S]*^---$/m);
    expect(B.skillFile(ALL).split("\n").filter((l) => l === "---")).toHaveLength(2);
    expect(B.fileTree({}).join("\n")).toContain("script/");
    expect(B.fileTree(ALL).join("\n")).toContain("requirements.txt");
  });
  it("matches situations to features", () => {
    const answers = Object.fromEntries(B.SITUATIONS.map((s) => [s.id, s.answer]));
    expect(B.judgeSituations(answers).allCorrect).toBe(true);
    expect(B.judgeSituations({ ...answers, spelling: "skill" }).allCorrect).toBe(false);
    expect(new Set(B.SITUATIONS.map((s) => s.answer)).size).toBe(6);
  });
});
