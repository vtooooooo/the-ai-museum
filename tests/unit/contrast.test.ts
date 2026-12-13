import { describe, expect, it } from "vitest";
import { GALLERIES, WINGS } from "@/content";

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
}
export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

const BG = ["#0E0D0C", "#151311", "#1C1916", "#25221E"];
const TEXT = { ivory: "#F4EEE3", "ivory-dim": "#CFC6B6", "ivory-mute": "#A69D8E", brass: "#CBAA6F", ok: "#7DCB91", warn: "#E9B65A", bad: "#EE8574", info: "#8FB3F5" };

describe("colour contrast (WCAG AA, 4.5:1 for text)", () => {
  it.each(Object.entries(TEXT))("%s text on every surface", (_, color) => {
    for (const bg of BG) expect(contrast(color, bg)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(GALLERIES.map((g) => [g.title, g.accent]))("%s accent on every surface", (_, accent) => {
    for (const bg of BG) expect(contrast(accent, bg)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(WINGS.map((w) => [w.name, w.accent]))("%s wing accent", (_, accent) => {
    expect(contrast(accent, BG[0]!)).toBeGreaterThanOrEqual(4.5);
  });
  it("dark text on accent buttons", () => {
    for (const g of GALLERIES) expect(contrast("#0E0D0C", g.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#0E0D0C", "#CBAA6F")).toBeGreaterThanOrEqual(4.5);
  });
});
