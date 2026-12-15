/** Cook Dinner — recipes shaped by your preferences, and a reusable "cooking skill" that remembers them. */
import { DISHES, INGREDIENTS, findDish, fitsDiet, type Diet, type Dish, type IngredientId, type Inventory } from "./kitchen";
import { hasAny, norm, parseMinutes } from "./text";

export type Spice = 0 | 1 | 2;
export type Style = "stovetop" | "oven" | "one-pot";

export interface CookPrefs {
  spice: Spice;
  style: Style;
  maxMinutes: number;
  diet: Diet[];
  avoid: IngredientId[];
}

export const SPICE = ["Mild", "Medium", "Hot"] as const;
export const STYLES: Record<Style, string> = { stovetop: "On the hob", oven: "In the oven", "one-pot": "One pot" };
export const DEFAULT_PREFS: CookPrefs = { spice: 1, style: "stovetop", maxMinutes: 45, diet: [], avoid: [] };

export interface DinnerRecipe {
  dishId: string;
  name: string;
  minutes: number;
  servings: number;
  ingredients: Inventory;
  steps: string[];
  notes: string[];
}

const PROTEIN_SWAP: Partial<Record<Diet, Partial<Record<IngredientId, IngredientId | null>>>> = {
  vegetarian: { chicken: "chickpeas" },
  vegan: { chicken: "chickpeas", cheese: null, eggs: "tofu", butter: "oil", yogurt: null },
  "dairy-free": { cheese: null, butter: "oil", milk: "oatmilk", yogurt: null },
  "gluten-free": { pasta: "rice", bread: null, tortillas: "rice" },
};

function title(id: IngredientId) {
  return INGREDIENTS[id].name.toLowerCase();
}

/** Build a dinner from a dish and preferences. Every change is explained in `notes`. */
export function buildDinner(dish: Dish, prefs: CookPrefs, servings = 2): DinnerRecipe {
  let ings: Inventory = { ...dish.ingredients };
  const notes: string[] = [];
  let name = dish.name;
  for (const d of prefs.diet) {
    for (const [from, to] of Object.entries(PROTEIN_SWAP[d] ?? {}) as [IngredientId, IngredientId | null][]) {
      if (ings[from] === undefined) continue;
      const q = ings[from]!;
      delete ings[from];
      if (to) {
        ings[to] = (ings[to] ?? 0) + (INGREDIENTS[to].unit === INGREDIENTS[from].unit ? q : 1);
        notes.push(`${INGREDIENTS[from].name} → ${title(to)} (${d.replace("-", " ")}).`);
        name = name.replace(INGREDIENTS[from].name, INGREDIENTS[to].name);
      } else notes.push(`No ${title(from)} (${d.replace("-", " ")}).`);
    }
  }
  for (const a of prefs.avoid) {
    if (ings[a] !== undefined) {
      delete ings[a];
      notes.push(`Left out ${title(a)}.`);
    }
  }
  let steps = [...dish.steps];
  if (dish.spiceable) {
    if (prefs.spice === 0) {
      if (ings.spice) ings.spice = ings.spice / 2;
      steps.push("Keep it mild — taste before adding any heat.");
    } else if (prefs.spice === 2) {
      ings.spice = (ings.spice ?? 0) + 1;
      steps.push("Add a pinch of chilli for heat.");
    }
  }
  let minutes = dish.minutes;
  if (prefs.style === "oven" && dish.canBake) {
    steps = [...steps.slice(0, -1), "Bake everything in a dish at 200°C for 15 minutes."];
    minutes += 10;
  } else if (prefs.style === "one-pot") {
    steps = ["Cook everything together in one large pot, starting with the slowest ingredients.", ...steps.slice(-1)];
    minutes -= 5;
  }
  if (minutes > prefs.maxMinutes) {
    notes.push(`Quicker version: smaller pieces and a hotter pan to fit ${prefs.maxMinutes} minutes.`);
    minutes = prefs.maxMinutes;
  }
  for (const k of Object.keys(ings) as IngredientId[]) ings[k] = Math.round(ings[k]! * servings * 10) / 10;
  ings = Object.fromEntries(Object.entries(ings).filter(([, v]) => (v as number) > 0));
  return { dishId: dish.id, name, minutes, servings, ingredients: ings, steps, notes };
}

/** Pick a dish: the one asked for, else the best match for what's in the kitchen. */
export function chooseDish(text: string, inv: Inventory, prefs: CookPrefs): { dish: Dish } | { ask: string } {
  const named = findDish(text);
  if (named) return { dish: named };
  const t = norm(text);
  const general = hasAny(t, ["dinner", "cook", "recipe", "meal", "something", "eat", "hungry", "tonight", "suggest", "what"]);
  if (!general) return { ask: `I don't have a recipe for that here. Try ${DISHES.slice(0, 5).map((d) => d.name.toLowerCase()).join(", ")}.` };
  const scored = DISHES.map((d) => {
    const r = buildDinner(d, prefs, 2);
    const have = Object.entries(r.ingredients).filter(([k, v]) => (inv[k as IngredientId] ?? 0) >= (v as number)).length;
    return { d, s: have / Object.keys(r.ingredients).length - (d.minutes > prefs.maxMinutes ? 0.3 : 0) };
  }).sort((a, b) => b.s - a.s);
  return { dish: scored[0]!.d };
}

/** Requests like "less spicy", "no onions", "make it vegan", "under 20 minutes", "bake it". */
export function adjustPrefs(prefs: CookPrefs, text: string): { prefs: CookPrefs; said: string[] } | { ask: string } {
  const t = norm(text);
  const p: CookPrefs = { ...prefs, diet: [...prefs.diet], avoid: [...prefs.avoid] };
  const said: string[] = [];
  if (hasAny(t, ["less spicy", "milder", "mild", "not spicy", "no spice", "less hot"])) {
    p.spice = 0;
    said.push("Mild.");
  } else if (hasAny(t, ["spicier", "more spicy", "hot", "spicy", "more heat", "extra spicy"])) {
    p.spice = 2;
    said.push("Hot.");
  }
  for (const [d, words] of [
    ["vegan", ["vegan", "plant based", "plant-based"]],
    ["vegetarian", ["vegetarian", "veggie", "no meat", "meat free", "meat-free"]],
    ["dairy-free", ["dairy free", "dairy-free", "no dairy", "lactose"]],
    ["gluten-free", ["gluten free", "gluten-free", "no gluten"]],
  ] as [Diet, string[]][]) {
    if (hasAny(t, words) && !p.diet.includes(d)) {
      p.diet.push(d);
      said.push(`${d[0]!.toUpperCase()}${d.slice(1).replace("-", " ")}.`);
    }
  }
  const avoid = t.match(/\b(?:no|without|skip|leave out|hold the|don't like|dont like|hate)\s+([a-z ]+?)(?:$|,|\.|\band\b)/g) ?? [];
  for (const a of avoid) {
    const word = a.replace(/^(no|without|skip|leave out|hold the|don't like|dont like|hate)\s+/, "").trim();
    const id = (Object.keys(INGREDIENTS) as IngredientId[]).find((k) => (INGREDIENTS[k].words as readonly string[]).some((w) => word === w || word === `${w}s` || word.startsWith(w)));
    if (id && !p.avoid.includes(id)) {
      p.avoid.push(id);
      said.push(`No ${title(id)}.`);
    }
  }
  const mins = parseMinutes(t);
  if (mins && hasAny(t, ["under", "within", "less than", "max", "quick", "in", "only"])) {
    p.maxMinutes = mins;
    said.push(`Ready in ${mins} minutes.`);
  } else if (hasAny(t, ["quicker", "faster", "quick"])) {
    p.maxMinutes = Math.max(15, Math.min(p.maxMinutes, 45) - 10);
    said.push(`Ready in ${p.maxMinutes} minutes.`);
  }
  if (hasAny(t, ["bake", "baked", "oven"])) {
    p.style = "oven";
    said.push("In the oven.");
  } else if (hasAny(t, ["one pot", "one-pot", "single pan", "one pan"])) {
    p.style = "one-pot";
    said.push("One pot.");
  }
  if (said.length === 0) return { ask: "I can change the spice, diet, cooking time, style, or leave something out — try “less spicy, no onions”." };
  return { prefs: p, said };
}

/* ---------------- The skill ---------------- */

export type When = "always" | "spicy" | "oven" | "contains";

export interface SkillRule {
  id: string;
  text: string;
  when: When;
  ingredient?: IngredientId;
}

export interface CookingSkill {
  name: string;
  description: string;
  rules: SkillRule[];
}

export function skillFrom(prefs: CookPrefs): CookingSkill {
  const rules: SkillRule[] = [{ id: "servings", text: "Cook for two.", when: "always" }];
  if (prefs.diet.length) rules.push({ id: "diet", text: `Keep it ${prefs.diet.map((d) => d.replace("-", " ")).join(" and ")}.`, when: "always" });
  rules.push({ id: "time", text: `Ready in ${prefs.maxMinutes} minutes or less.`, when: "always" });
  rules.push({ id: "spice", text: `Spice level: ${SPICE[prefs.spice].toLowerCase()}.`, when: "spicy" });
  if (prefs.style !== "stovetop") rules.push({ id: "style", text: prefs.style === "oven" ? "Bake it when the dish allows." : "Use one pot.", when: prefs.style === "oven" ? "oven" : "always" });
  for (const a of prefs.avoid) rules.push({ id: `avoid-${a}`, text: `Leave out ${title(a)}.`, when: "contains", ingredient: a });
  return { name: "my-cooking", description: "Use when I ask what to cook, or for a recipe or meal plan.", rules };
}

export function prefsFrom(skill: CookingSkill, base: CookPrefs = DEFAULT_PREFS): CookPrefs {
  const p: CookPrefs = { ...base, diet: [], avoid: [] };
  for (const r of skill.rules) {
    if (r.id === "diet") p.diet = (["vegan", "vegetarian", "dairy-free", "gluten-free", "nut-free"] as Diet[]).filter((d) => r.text.includes(d.replace("-", " ")));
    if (r.id === "time") p.maxMinutes = parseMinutes(r.text) ?? p.maxMinutes;
    if (r.id === "spice") p.spice = r.text.includes("mild") ? 0 : r.text.includes("hot") ? 2 : 1;
    if (r.id === "style") p.style = r.text.includes("Bake") ? "oven" : "one-pot";
    if (r.when === "contains" && r.ingredient) p.avoid.push(r.ingredient);
  }
  return p;
}

/** Does the request call for the skill? Matched against its description, as a real assistant would. */
export function skillMatches(skill: CookingSkill, text: string): boolean {
  return hasAny(text, ["cook", "dinner", "recipe", "meal", "lunch", "make", "eat", ...DISHES.flatMap((d) => d.words)]) && skill.description.length > 0;
}

/** Which rules load for this dish — the rest stay unread (progressive disclosure). */
export function rulesFor(skill: CookingSkill, dish: Dish): { loaded: SkillRule[]; skipped: SkillRule[] } {
  const loaded: SkillRule[] = [];
  const skipped: SkillRule[] = [];
  for (const r of skill.rules) {
    const relevant =
      r.when === "always" ||
      (r.when === "spicy" && dish.spiceable) ||
      (r.when === "oven" && dish.canBake) ||
      (r.when === "contains" && r.ingredient !== undefined && dish.ingredients[r.ingredient] !== undefined);
    (relevant ? loaded : skipped).push(r);
  }
  return { loaded, skipped };
}

export function dietOk(r: DinnerRecipe, diet: Diet[]) {
  return fitsDiet(r.ingredients, diet);
}
