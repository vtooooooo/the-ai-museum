/** Get Ready — a virtual wardrobe and two simulated outfit "models": a quick one and a thoughtful one. */

export type ItemType = "tshirt" | "shirt" | "sweater" | "hoodie" | "jacket" | "jeans" | "trousers" | "shorts" | "shoes";
export type Slot = "top" | "outer" | "bottom" | "shoes";
export type ColorId = "white" | "black" | "grey" | "navy" | "blue" | "beige" | "green" | "red";

export const ITEMS: Record<ItemType, { label: string; plural: string; slot: Slot }> = {
  tshirt: { label: "T-shirt", plural: "T-shirts", slot: "top" },
  shirt: { label: "Shirt", plural: "Shirts", slot: "top" },
  sweater: { label: "Sweater", plural: "Sweaters", slot: "top" },
  hoodie: { label: "Hoodie", plural: "Hoodies", slot: "top" },
  jacket: { label: "Jacket", plural: "Jackets", slot: "outer" },
  jeans: { label: "Jeans", plural: "Jeans", slot: "bottom" },
  trousers: { label: "Trousers", plural: "Trousers", slot: "bottom" },
  shorts: { label: "Shorts", plural: "Shorts", slot: "bottom" },
  shoes: { label: "Shoes", plural: "Shoes", slot: "shoes" },
};

/** Garment colours are data (drawn on the mannequin), so they live here rather than in components. */
export const COLORS: Record<ColorId, { label: string; hex: string; neutral: boolean }> = {
  white: { label: "White", hex: "#ECE7DD", neutral: true },
  black: { label: "Black", hex: "#26231F", neutral: true },
  grey: { label: "Grey", hex: "#8C8780", neutral: true },
  navy: { label: "Navy", hex: "#2B3A5C", neutral: true },
  beige: { label: "Beige", hex: "#CDB892", neutral: true },
  blue: { label: "Blue", hex: "#4C7BC4", neutral: false },
  green: { label: "Green", hex: "#4F8A5B", neutral: false },
  red: { label: "Red", hex: "#B5483F", neutral: false },
};

export type Wardrobe = Partial<Record<ItemType, ColorId[]>>;

export interface Piece {
  type: ItemType;
  color: ColorId;
}

export interface Outfit {
  top: Piece;
  outer?: Piece;
  bottom: Piece;
  shoes: Piece;
}

export interface DayContext {
  rain: boolean;
  tempC: number;
  /** The day includes work (from the morning schedule). */
  work: boolean;
}

export const DEFAULT_WARDROBE: Wardrobe = {
  tshirt: ["white", "black"],
  shirt: ["blue"],
  hoodie: ["grey"],
  jacket: ["navy"],
  jeans: ["blue"],
  shorts: ["beige"],
  shoes: ["white"],
};

export function missingBasics(w: Wardrobe): Slot[] {
  const has = (slot: Slot) => (Object.keys(w) as ItemType[]).some((t) => ITEMS[t].slot === slot && (w[t]?.length ?? 0) > 0);
  return (["top", "bottom", "shoes"] as Slot[]).filter((s) => !has(s));
}

/** The assistant's catalogue of what you selected — counts by type and colour. */
export function catalogue(w: Wardrobe): string[] {
  return (Object.keys(ITEMS) as ItemType[])
    .filter((t) => (w[t]?.length ?? 0) > 0)
    .map((t) => `${w[t]!.length} ${w[t]!.length === 1 ? ITEMS[t].label.toLowerCase() : ITEMS[t].plural.toLowerCase()} — ${w[t]!.map((c) => COLORS[c].label.toLowerCase()).join(", ")}`);
}

function pieces(w: Wardrobe, slot: Slot): Piece[] {
  return (Object.keys(ITEMS) as ItemType[]).filter((t) => ITEMS[t].slot === slot).flatMap((t) => (w[t] ?? []).map((color) => ({ type: t, color })));
}

export function allOutfits(w: Wardrobe): Outfit[] {
  const tops = pieces(w, "top");
  const outers: (Piece | undefined)[] = [undefined, ...pieces(w, "outer")];
  const bottoms = pieces(w, "bottom");
  const shoes = pieces(w, "shoes");
  const out: Outfit[] = [];
  for (const top of tops) for (const outer of outers) for (const bottom of bottoms) for (const s of shoes) out.push({ top, ...(outer ? { outer } : {}), bottom, shoes: s });
  return out;
}

const cold = (c: DayContext) => c.tempC < 16;

function weatherScore(o: Outfit, c: DayContext): number {
  let s = 0;
  if ((c.rain || cold(c)) && o.bottom.type === "shorts") s -= 5;
  if (c.rain || cold(c)) s += o.outer ? 3 : o.top.type === "hoodie" || o.top.type === "sweater" ? 1 : -2;
  if (!c.rain && !cold(c) && o.outer) s -= 2;
  if (!cold(c) && o.top.type === "sweater") s -= 1;
  return s;
}

function occasionScore(o: Outfit, c: DayContext): number {
  if (!c.work) return 0;
  let s = 0;
  if (o.top.type === "shirt") s += 2;
  if (o.top.type === "hoodie") s -= 1;
  if (o.bottom.type === "trousers") s += 1;
  if (o.bottom.type === "shorts") s -= 2;
  return s;
}

function colourScore(o: Outfit): number {
  const parts = [o.top, o.outer, o.bottom].filter(Boolean) as Piece[];
  const bright = [...new Set(parts.filter((p) => !COLORS[p.color].neutral).map((p) => p.color))];
  let s = bright.length === 0 ? 1 : bright.length === 1 ? 2 : -2;
  if (o.top.color === o.bottom.color && o.bottom.type !== "jeans") s -= 1;
  if (o.outer && o.outer.color === o.top.color) s -= 1;
  return s;
}

export type Model = "basic" | "quick" | "thoughtful";

export function score(o: Outfit, c: DayContext, model: Model): number {
  if (model === "quick") return weatherScore(o, c);
  if (model === "basic") return weatherScore(o, c) + occasionScore(o, c);
  return weatherScore(o, c) + occasionScore(o, c) + colourScore(o);
}

/** Best outfit for a model; the first of equally good outfits wins, so results are stable. */
export function pickOutfit(w: Wardrobe, c: DayContext, model: Model, fixed?: Partial<Outfit>): Outfit | null {
  let best: Outfit | null = null;
  let bestScore = -Infinity;
  for (const o of allOutfits(w)) {
    if (fixed?.top && (o.top.type !== fixed.top.type || o.top.color !== fixed.top.color)) continue;
    if (fixed?.bottom && (o.bottom.type !== fixed.bottom.type || o.bottom.color !== fixed.bottom.color)) continue;
    if (fixed?.shoes && (o.shoes.type !== fixed.shoes.type || o.shoes.color !== fixed.shoes.color)) continue;
    if (fixed && "outer" in fixed) {
      if (!fixed.outer !== !o.outer) continue;
      if (fixed.outer && o.outer && (fixed.outer.type !== o.outer.type || fixed.outer.color !== o.outer.color)) continue;
    }
    const s = score(o, c, model);
    if (s > bestScore) {
      best = o;
      bestScore = s;
    }
  }
  return best;
}

export function describe(p: Piece): string {
  return `${COLORS[p.color].label.toLowerCase()} ${ITEMS[p.type].label.toLowerCase()}`;
}

export function sameOutfit(a: Outfit | null | undefined, b: Outfit | null | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/** Why an outfit suits the day, in plain words. */
export function reasons(o: Outfit, c: DayContext, model: Model): string[] {
  const r: string[] = [];
  if (c.rain || cold(c)) r.push(o.outer ? `The ${describe(o.outer)} keeps you dry and warm.` : o.bottom.type === "shorts" ? "Shorts in the rain — not ideal." : "No jacket in your wardrobe — layer up.");
  else r.push(o.outer ? "A jacket may be too warm today." : "Light layers for a warm day.");
  if (model !== "quick" && c.work) r.push(o.top.type === "shirt" ? "A shirt works well for the office." : "Smart enough for work.");
  if (model === "thoughtful") {
    const bright = [o.top, o.outer, o.bottom].filter((p): p is Piece => !!p && !COLORS[p.color].neutral);
    r.push(bright.length <= 1 ? "The colours go well together." : "Two bright colours compete — a neutral would help.");
  }
  return r;
}
