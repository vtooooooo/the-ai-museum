import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_EXHIBITS } from "@/content";

/**
 * docs/CONTENT_COVERAGE.md is the coverage matrix. Every concept ID in it must be
 * referenced by at least one exhibit's sourceConcepts — and vice versa.
 */
const matrix = readFileSync(path.resolve(__dirname, "../../docs/CONTENT_COVERAGE.md"), "utf8");
const conceptIds = [...new Set([...matrix.matchAll(/^\| (c\d+\.[A-Za-z0-9]+) \|/gm)].map((m) => m[1]!))];

describe("content coverage matrix", () => {
  it("lists concepts for all ten courses", () => {
    const courses = new Set(conceptIds.map((id) => id.split(".")[0]));
    expect(courses.size).toBe(10);
    expect(conceptIds.length).toBeGreaterThan(90);
  });

  it("every concept in the matrix is taught by at least one exhibit", () => {
    const referenced = new Set(ALL_EXHIBITS.flatMap((e) => e.sourceConcepts));
    const missing = conceptIds.filter((id) => !referenced.has(id as `c${number}.${string}`));
    expect(missing, `Concepts not referenced by any exhibit: ${missing.join(", ")}`).toEqual([]);
  });

  it("exhibits reference only concepts that exist in the matrix", () => {
    const known = new Set(conceptIds);
    const unknown = ALL_EXHIBITS.flatMap((e) => e.sourceConcepts.filter((c) => !known.has(c)).map((c) => `${e.id}:${c}`));
    expect(unknown).toEqual([]);
  });
});
