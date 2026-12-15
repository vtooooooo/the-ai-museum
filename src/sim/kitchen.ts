/** A working virtual kitchen: ingredients, an inventory that changes, and recipes the simulated agent can use. */
import { norm, parseNumber, singular } from "./text";

export type Unit = "" | "g" | "ml" | "slices" | "tbsp" | "cloves";

interface IngDef {
  name: string;
  unit: Unit;
  /** Typical pack, used when no amount is given. */
  pack: number;
  words: string[];
  tags?: ("meat" | "dairy" | "egg" | "gluten" | "nut" | "animal")[];
}

export const INGREDIENTS = {
  eggs: { name: "Eggs", unit: "", pack: 6, words: ["egg", "eggs"], tags: ["egg", "animal"] },
  bread: { name: "Bread", unit: "slices", pack: 10, words: ["bread", "toast", "loaf", "slices of bread"], tags: ["gluten"] },
  milk: { name: "Milk", unit: "ml", pack: 1000, words: ["milk", "cow milk", "cows milk"], tags: ["dairy", "animal"] },
  oatmilk: { name: "Oat milk", unit: "ml", pack: 1000, words: ["oat milk", "oatmilk", "plant milk", "almond milk", "soy milk"] },
  oats: { name: "Oats", unit: "g", pack: 500, words: ["oats", "oatmeal", "porridge oats", "rolled oats"] },
  banana: { name: "Bananas", unit: "", pack: 4, words: ["banana", "bananas"] },
  berries: { name: "Berries", unit: "g", pack: 150, words: ["berries", "blueberries", "strawberries", "raspberries"] },
  apple: { name: "Apples", unit: "", pack: 4, words: ["apple", "apples"] },
  yogurt: { name: "Yogurt", unit: "g", pack: 500, words: ["yogurt", "yoghurt", "greek yogurt"], tags: ["dairy", "animal"] },
  butter: { name: "Butter", unit: "g", pack: 250, words: ["butter"], tags: ["dairy", "animal"] },
  cheese: { name: "Cheese", unit: "g", pack: 200, words: ["cheese", "cheddar", "mozzarella", "parmesan", "feta"], tags: ["dairy", "animal"] },
  spinach: { name: "Spinach", unit: "g", pack: 200, words: ["spinach"] },
  tomato: { name: "Tomatoes", unit: "", pack: 4, words: ["tomato", "tomatoes"] },
  avocado: { name: "Avocados", unit: "", pack: 2, words: ["avocado", "avocados"] },
  honey: { name: "Honey", unit: "tbsp", pack: 20, words: ["honey"], tags: ["animal"] },
  peanutbutter: { name: "Peanut butter", unit: "tbsp", pack: 20, words: ["peanut butter", "nut butter"], tags: ["nut"] },
  tofu: { name: "Tofu", unit: "g", pack: 400, words: ["tofu"] },
  flour: { name: "Flour", unit: "g", pack: 1000, words: ["flour"], tags: ["gluten"] },
  oil: { name: "Oil", unit: "tbsp", pack: 30, words: ["oil", "olive oil", "vegetable oil"] },
  pasta: { name: "Pasta", unit: "g", pack: 500, words: ["pasta", "spaghetti", "penne", "noodles"], tags: ["gluten"] },
  rice: { name: "Rice", unit: "g", pack: 1000, words: ["rice"] },
  chicken: { name: "Chicken", unit: "g", pack: 500, words: ["chicken", "chicken breast"], tags: ["meat", "animal"] },
  chickpeas: { name: "Chickpeas", unit: "g", pack: 400, words: ["chickpeas", "chickpea", "garbanzo"] },
  beans: { name: "Beans", unit: "g", pack: 400, words: ["beans", "black beans", "kidney beans"] },
  lentils: { name: "Lentils", unit: "g", pack: 500, words: ["lentils", "lentil"] },
  onion: { name: "Onions", unit: "", pack: 3, words: ["onion", "onions"] },
  garlic: { name: "Garlic", unit: "cloves", pack: 10, words: ["garlic"] },
  pepper: { name: "Peppers", unit: "", pack: 3, words: ["pepper", "peppers", "bell pepper", "capsicum"] },
  potato: { name: "Potatoes", unit: "", pack: 6, words: ["potato", "potatoes"] },
  carrot: { name: "Carrots", unit: "", pack: 6, words: ["carrot", "carrots"] },
  mushrooms: { name: "Mushrooms", unit: "g", pack: 250, words: ["mushroom", "mushrooms"] },
  coconutmilk: { name: "Coconut milk", unit: "ml", pack: 400, words: ["coconut milk"] },
  tinnedtomato: { name: "Tinned tomatoes", unit: "g", pack: 400, words: ["tinned tomatoes", "canned tomatoes", "tomato sauce", "passata"] },
  tortillas: { name: "Tortillas", unit: "", pack: 8, words: ["tortilla", "tortillas", "wraps", "wrap"], tags: ["gluten"] },
  stock: { name: "Stock", unit: "ml", pack: 1000, words: ["stock", "broth"] },
  spice: { name: "Spice mix", unit: "tbsp", pack: 10, words: ["spice", "spices", "curry powder", "chilli", "chili", "paprika", "cumin"] },
} satisfies Record<string, IngDef>;

export type IngredientId = keyof typeof INGREDIENTS;
export type Inventory = Partial<Record<IngredientId, number>>;

const ALL = Object.entries(INGREDIENTS) as [IngredientId, IngDef][];
/** Longest phrases first so "peanut butter" beats "butter" and "oat milk" beats "milk". */
const PHRASES = ALL.flatMap(([id, d]) => d.words.map((w) => ({ id, w }))).sort((a, b) => b.w.length - a.w.length);

export function amount(id: IngredientId, qty: number): string {
  const d: IngDef = INGREDIENTS[id];
  const q = Math.round(qty * 10) / 10;
  const one = q <= 1;
  if (d.unit === "") return `${q} ${one ? singular(d.name.toLowerCase()) : d.name.toLowerCase()}`;
  const unit = one && d.unit !== "g" && d.unit !== "ml" && d.unit !== "tbsp" ? singular(d.unit) : d.unit;
  return `${q}${d.unit === "g" || d.unit === "ml" ? "" : " "}${unit} ${d.name.toLowerCase()}`;
}

/**
 * "2 eggs, a loaf of bread, 500ml milk and some oats" → inventory.
 * Words it doesn't recognise are returned so the visitor can see what was skipped.
 */
export function parseIngredients(text: string): { items: Inventory; unknown: string[] } {
  const items: Inventory = {};
  const unknown: string[] = [];
  const chunks = text
    .split(/,|;|\band\b|\bplus\b|\n|&/i)
    .map((c) => norm(c))
    .filter(Boolean);
  for (const chunk of chunks) {
    let rest = chunk;
    const found: IngredientId[] = [];
    for (const { id, w } of PHRASES) {
      const re = new RegExp(`(^|[^a-z])${w}(?:es|s)?($|[^a-z])`);
      if (re.test(rest)) {
        if (!found.includes(id)) found.push(id);
        rest = rest.replace(re, " ");
      }
    }
    if (found.length === 0) {
      const word = chunk.replace(/^(some|a|an|the|\d+\S*)\s+/g, "").trim();
      if (word && !/^(i have|we have|there is|there are|got|in my fridge|fridge)$/.test(word)) unknown.push(word);
      continue;
    }
    for (const id of found) {
      const d: IngDef = INGREDIENTS[id];
      const unitMatch = chunk.match(/(\d+(?:\.\d+)?)\s*(kg|g|grams?|l|litres?|liters?|ml)\b/);
      let qty: number;
      if (unitMatch && found.length === 1) {
        const n = parseFloat(unitMatch[1]!);
        const u = unitMatch[2]!;
        qty = u === "kg" || u.startsWith("l") ? n * 1000 : n;
      } else {
        const n = found.length === 1 ? parseNumber(chunk.replace(/\b(a|an|some)\b/g, "")) : null;
        qty = n === null ? d.pack : d.unit === "" || d.unit === "slices" || d.unit === "cloves" || d.unit === "tbsp" ? n : n * d.pack;
      }
      items[id] = (items[id] ?? 0) + qty;
    }
  }
  return { items, unknown };
}

export function addTo(inv: Inventory, add: Inventory): Inventory {
  const out: Inventory = { ...inv };
  for (const [k, v] of Object.entries(add) as [IngredientId, number][]) out[k] = (out[k] ?? 0) + v;
  return out;
}

export function takeFrom(inv: Inventory, use: Inventory): Inventory {
  const out: Inventory = { ...inv };
  for (const [k, v] of Object.entries(use) as [IngredientId, number][]) {
    const left = Math.round(((out[k] ?? 0) - v) * 10) / 10;
    if (left > 0) out[k] = left;
    else delete out[k];
  }
  return out;
}

/* ---------------- Recipes ---------------- */

export type Diet = "vegetarian" | "vegan" | "dairy-free" | "gluten-free" | "nut-free";
export type Trait = "quick" | "protein" | "sweet" | "savoury" | "light" | "filling";

export const DIETS: Record<Diet, string> = { vegetarian: "Vegetarian", vegan: "Vegan", "dairy-free": "No dairy", "gluten-free": "No gluten", "nut-free": "No nuts" };
export const TRAITS: Record<Trait, string> = { quick: "Quick", protein: "High protein", sweet: "Sweet", savoury: "Savoury", light: "Light", filling: "Filling" };

export interface Recipe {
  id: string;
  name: string;
  minutes: number;
  traits: Trait[];
  /** Per serving. */
  ingredients: Inventory;
  steps: string[];
  /** The ingredient most likely to run out — differs between recipes. */
  fragile: IngredientId;
}

export const BREAKFASTS: Recipe[] = [
  { id: "omelette", name: "Spinach omelette", minutes: 12, traits: ["protein", "savoury", "quick"], ingredients: { eggs: 2, spinach: 40, cheese: 20, oil: 1 }, steps: ["Whisk the eggs.", "Wilt the spinach in a pan with the oil.", "Pour in the eggs, add cheese, fold and serve."], fragile: "spinach" },
  { id: "scrambled", name: "Scrambled eggs on toast", minutes: 10, traits: ["protein", "savoury", "quick", "filling"], ingredients: { eggs: 2, bread: 2, butter: 10 }, steps: ["Toast the bread.", "Stir the eggs in a pan with butter until just set.", "Serve on the toast."], fragile: "butter" },
  { id: "porridge", name: "Banana porridge", minutes: 8, traits: ["sweet", "filling", "quick"], ingredients: { oats: 50, milk: 250, banana: 1, honey: 1 }, steps: ["Simmer the oats in the milk for 5 minutes.", "Slice the banana on top.", "Drizzle with honey."], fragile: "milk" },
  { id: "yogurt-bowl", name: "Yogurt and berry bowl", minutes: 5, traits: ["light", "sweet", "quick", "protein"], ingredients: { yogurt: 200, berries: 60, oats: 30, honey: 1 }, steps: ["Spoon the yogurt into a bowl.", "Top with berries and oats.", "Add a little honey."], fragile: "berries" },
  { id: "pb-toast", name: "Peanut butter banana toast", minutes: 5, traits: ["sweet", "quick", "filling"], ingredients: { bread: 2, peanutbutter: 2, banana: 1 }, steps: ["Toast the bread.", "Spread the peanut butter.", "Top with sliced banana."], fragile: "banana" },
  { id: "avo-toast", name: "Avocado toast with egg", minutes: 10, traits: ["savoury", "protein", "filling"], ingredients: { bread: 2, avocado: 1, eggs: 1 }, steps: ["Toast the bread.", "Mash the avocado on top.", "Fry the egg and add it."], fragile: "avocado" },
  { id: "tofu-scramble", name: "Tofu scramble", minutes: 12, traits: ["protein", "savoury"], ingredients: { tofu: 150, spinach: 30, tomato: 1, oil: 1 }, steps: ["Crumble the tofu into a hot pan with the oil.", "Add chopped tomato and spinach.", "Season and cook for 5 minutes."], fragile: "tofu" },
  { id: "pancakes", name: "Banana pancakes", minutes: 20, traits: ["sweet", "filling"], ingredients: { flour: 60, milk: 100, eggs: 1, banana: 1 }, steps: ["Mash the banana and whisk with egg, milk and flour.", "Cook small pancakes in a hot pan.", "Stack and serve."], fragile: "flour" },
  { id: "overnight", name: "Apple oats", minutes: 6, traits: ["light", "sweet", "quick"], ingredients: { oats: 50, oatmilk: 150, apple: 1 }, steps: ["Mix the oats with the oat milk.", "Grate in the apple.", "Rest for 3 minutes and eat."], fragile: "apple" },
  { id: "toast-tomato", name: "Tomato toast", minutes: 6, traits: ["light", "savoury", "quick"], ingredients: { bread: 2, tomato: 1, oil: 1 }, steps: ["Toast the bread.", "Rub with tomato.", "Drizzle with oil."], fragile: "tomato" },
  { id: "cheese-toast", name: "Cheese and tomato toast", minutes: 8, traits: ["savoury", "quick", "filling"], ingredients: { bread: 2, cheese: 30, tomato: 1 }, steps: ["Toast the bread.", "Add sliced tomato and cheese.", "Grill until the cheese melts."], fragile: "cheese" },
];

export const SUBSTITUTES: Partial<Record<IngredientId, IngredientId[]>> = {
  milk: ["oatmilk", "yogurt"],
  oatmilk: ["milk"],
  butter: ["oil"],
  oil: ["butter"],
  spinach: ["tomato", "mushrooms", "pepper"],
  berries: ["banana", "apple"],
  banana: ["apple", "berries"],
  apple: ["banana", "berries"],
  avocado: ["tomato", "cheese"],
  tofu: ["eggs", "chickpeas"],
  flour: ["oats"],
  tomato: ["spinach", "avocado", "pepper"],
  honey: ["peanutbutter"],
  cheese: ["avocado"],
  eggs: ["tofu"],
  bread: ["tortillas"],
  chicken: ["chickpeas", "tofu", "beans"],
  pasta: ["rice"],
  rice: ["pasta", "potato"],
  onion: ["garlic"],
  coconutmilk: ["yogurt", "tinnedtomato"],
};

export function fitsDiet(ings: Inventory, diet: Diet[]): boolean {
  return (Object.keys(ings) as IngredientId[]).every((id) => {
    const tags: readonly string[] = (INGREDIENTS[id] as IngDef).tags ?? [];
    if (diet.includes("vegan") && tags.includes("animal")) return false;
    if (diet.includes("vegetarian") && tags.includes("meat")) return false;
    if (diet.includes("dairy-free") && tags.includes("dairy")) return false;
    if (diet.includes("gluten-free") && tags.includes("gluten")) return false;
    if (diet.includes("nut-free") && tags.includes("nut")) return false;
    return true;
  });
}

export function missing(ings: Inventory, inv: Inventory, servings = 1): Inventory {
  const out: Inventory = {};
  for (const [k, v] of Object.entries(ings) as [IngredientId, number][]) {
    const need = v * servings - (inv[k] ?? 0);
    if (need > 0.001) out[k] = Math.round(need * 10) / 10;
  }
  return out;
}

export function scale(ings: Inventory, servings: number): Inventory {
  const out: Inventory = {};
  for (const [k, v] of Object.entries(ings) as [IngredientId, number][]) out[k] = Math.round(v * servings * 10) / 10;
  return out;
}

export interface BreakfastGoal {
  diet: Diet[];
  traits: Trait[];
  minutes: number;
  /** After a strength or muscle workout, protein matters more. */
  protein: boolean;
}

export interface Ranked {
  recipe: Recipe;
  missing: Inventory;
  score: number;
}

export function rankBreakfasts(goal: BreakfastGoal, inv: Inventory): Ranked[] {
  return BREAKFASTS.filter((r) => fitsDiet(r.ingredients, goal.diet))
    .map((recipe) => {
      const miss = missing(recipe.ingredients, inv);
      let score = recipe.traits.filter((t) => goal.traits.includes(t)).length * 2 - Object.keys(miss).length * 5;
      if (goal.protein && recipe.traits.includes("protein")) score += 2;
      if (recipe.minutes > goal.minutes) score -= 3;
      return { recipe, missing: miss, score };
    })
    .sort((a, b) => b.score - a.score);
}

export interface Substitution {
  from: IngredientId;
  to: IngredientId;
}

export type Adaptation =
  | { kind: "substitute"; recipe: Recipe; substitution: Substitution; log: string[] }
  | { kind: "switch"; recipe: Recipe; log: string[] }
  | { kind: "none"; log: string[] };

/** The agent loop after an ingredient runs out: observe → try a substitute → else switch recipe. */
export function adapt(recipe: Recipe, gone: IngredientId, inv: Inventory, diet: Diet[]): Adaptation {
  const name = INGREDIENTS[gone].name.toLowerCase();
  const log = [`Checked the kitchen: no ${name} left.`];
  const need = recipe.ingredients[gone] ?? 0;
  for (const alt of SUBSTITUTES[gone] ?? []) {
    const unitsMatch = (INGREDIENTS[alt] as IngDef).unit === (INGREDIENTS[gone] as IngDef).unit;
    const from = (INGREDIENTS[gone] as IngDef).unit;
    const to = (INGREDIENTS[alt] as IngDef).unit;
    // Rough kitchen conversions: a tablespoon is about 15 g or ml.
    const qty = unitsMatch ? need : to === "" ? 1 : from === "tbsp" && (to === "g" || to === "ml") ? need * 15 : to === "tbsp" && (from === "g" || from === "ml") ? Math.max(1, Math.round(need / 15)) : need;
    const swapped: Inventory = { ...recipe.ingredients };
    delete swapped[gone];
    swapped[alt] = (swapped[alt] ?? 0) + qty;
    if ((inv[alt] ?? 0) >= qty && fitsDiet(swapped, diet)) {
      log.push(`Looked for a substitute: ${INGREDIENTS[alt].name.toLowerCase()} is in stock.`, `Updated the recipe to use ${INGREDIENTS[alt].name.toLowerCase()}.`);
      return {
        kind: "substitute",
        recipe: { ...recipe, ingredients: swapped, steps: recipe.steps.map((s) => s.replace(new RegExp(name.replace(/s$/, ""), "i"), INGREDIENTS[alt].name.toLowerCase())) },
        substitution: { from: gone, to: alt },
        log,
      };
    }
  }
  log.push("No good substitute in stock.");
  const other = BREAKFASTS.find((r) => r.id !== recipe.id && fitsDiet(r.ingredients, diet) && Object.keys(missing(r.ingredients, inv)).length === 0);
  if (other) {
    log.push(`Searched recipes: ${other.name} works with what you have.`);
    return { kind: "switch", recipe: other, log };
  }
  log.push("Nothing else can be made — this needs your help.");
  return { kind: "none", log };
}

/* ---------------- Dinner ---------------- */

export interface Dish {
  id: string;
  name: string;
  words: string[];
  minutes: number;
  /** Per serving; "protein" is swapped for vegetarian/vegan diets. */
  ingredients: Inventory;
  spiceable: boolean;
  canBake: boolean;
  steps: string[];
}

export const DISHES: Dish[] = [
  { id: "pasta", name: "Tomato pasta", words: ["pasta", "spaghetti", "penne", "italian"], minutes: 25, ingredients: { pasta: 100, tinnedtomato: 200, onion: 0.5, garlic: 1, cheese: 20 }, spiceable: true, canBake: true, steps: ["Boil the pasta.", "Soften onion and garlic, add the tomatoes and simmer.", "Toss the pasta in the sauce and top with cheese."] },
  { id: "curry", name: "Chicken curry", words: ["curry", "indian", "masala"], minutes: 35, ingredients: { chicken: 150, coconutmilk: 150, onion: 0.5, garlic: 1, rice: 80, spice: 1 }, spiceable: true, canBake: false, steps: ["Cook the rice.", "Brown the chicken with onion, garlic and spice.", "Add coconut milk and simmer for 15 minutes."] },
  { id: "stirfry", name: "Vegetable stir-fry", words: ["stir fry", "stir-fry", "stirfry", "wok", "noodle", "noodles"], minutes: 20, ingredients: { rice: 80, pepper: 1, carrot: 1, tofu: 100, oil: 1, garlic: 1 }, spiceable: true, canBake: false, steps: ["Cook the rice.", "Stir-fry tofu in a hot pan.", "Add sliced pepper, carrot and garlic for 4 minutes."] },
  { id: "soup", name: "Lentil soup", words: ["soup", "stew", "lentil"], minutes: 30, ingredients: { lentils: 70, carrot: 1, onion: 0.5, stock: 300, bread: 1 }, spiceable: true, canBake: false, steps: ["Soften onion and carrot.", "Add lentils and stock; simmer 20 minutes.", "Serve with bread."] },
  { id: "tacos", name: "Bean tacos", words: ["taco", "tacos", "mexican", "burrito", "wrap"], minutes: 20, ingredients: { tortillas: 2, beans: 100, tomato: 1, cheese: 20, pepper: 0.5 }, spiceable: true, canBake: true, steps: ["Warm the beans with chopped pepper.", "Warm the tortillas.", "Fill with beans, tomato and cheese."] },
  { id: "potatoes", name: "Baked potatoes", words: ["potato", "potatoes", "jacket potato", "baked potato"], minutes: 45, ingredients: { potato: 1, beans: 100, cheese: 30, butter: 10 }, spiceable: false, canBake: true, steps: ["Bake the potatoes for 40 minutes.", "Warm the beans.", "Split the potatoes and fill with butter, beans and cheese."] },
  { id: "omelette", name: "Mushroom omelette", words: ["omelette", "omelet", "eggs"], minutes: 15, ingredients: { eggs: 3, mushrooms: 80, cheese: 20, oil: 1 }, spiceable: false, canBake: false, steps: ["Fry the mushrooms in oil.", "Whisk and pour in the eggs.", "Add cheese, fold and serve."] },
  { id: "risotto", name: "Mushroom risotto", words: ["risotto"], minutes: 40, ingredients: { rice: 90, mushrooms: 100, onion: 0.5, stock: 350, cheese: 20 }, spiceable: false, canBake: true, steps: ["Soften the onion and mushrooms.", "Stir in the rice, then the stock a ladle at a time.", "Finish with cheese."] },
];

export function findDish(text: string): Dish | null {
  const t = norm(text);
  return DISHES.find((d) => d.words.some((w) => new RegExp(`(^|[^a-z])${w}($|[^a-z])`).test(t))) ?? null;
}

export function dishNames(): string {
  return DISHES.map((d) => d.name.toLowerCase()).join(", ");
}
