import { describe, expect, it } from "vitest";
import { fmtTime, parseMinutes, parseTime } from "@/sim/text";
import { applyVerifiedWeather, arrival, firstRequest, lateBy, planMorning, reviseMorning, workoutMinutes } from "@/sim/schedule";
import { estimateMinutes, organiseOwn, planWorkout, replacement } from "@/sim/workout";
import { DEFAULT_WARDROBE, missingBasics, pickOutfit, type Wardrobe } from "@/sim/wardrobe";
import { adapt, BREAKFASTS, parseIngredients, rankBreakfasts, scale, takeFrom } from "@/sim/kitchen";
import { adjustPrefs, buildDinner, chooseDish, DEFAULT_PREFS, rulesFor, skillFrom } from "@/sim/cook";
import { DISHES } from "@/sim/kitchen";
import { applyFeatures, readBugReport, readRequest, refresh, regressionCheck, tasksFromDay } from "@/sim/tasks";
import { incidentOn, NO_DATA, rankRoutes, shortestPath, viaStop } from "@/sim/route";
import { compare, makeMaze, ROUND_SEEDS, solve, START } from "@/sim/maze";
import { buildRoutine } from "@/sim/routine";
import { parseDay } from "@/lib/day/state";

describe("text helpers", () => {
  it("reads times and durations without mixing them up", () => {
    expect(parseTime("work starts at 9")).toBe(540);
    expect(parseTime("I get up at 6:30am")).toBe(390);
    expect(parseTime("leave by 5.45 pm")).toBe(17 * 60 + 45);
    expect(parseTime("make it 30 minutes")).toBeNull();
    expect(parseMinutes("half an hour")).toBe(30);
    expect(parseMinutes("1 hour 15 min")).toBe(75);
    expect(fmtTime(13 * 60 + 5)).toBe("1:05 PM");
  });
});

describe("morning schedule", () => {
  it("plans a morning that fits, and reads times from the request", () => {
    const r = firstRequest("Plan my morning — I wake at 6:30 and work starts at 9:30");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.wake).toBe(390);
    expect(r.result.workStart).toBe(570);
    expect(lateBy(r.result)).toBeLessThanOrEqual(-10);
  });
  it("asks again for requests it cannot handle", () => {
    expect(firstRequest("what's the capital of France").ok).toBe(false);
    expect(firstRequest("").ok).toBe(false);
  });
  it("the verified rain makes you late; a revision in your words fixes it", () => {
    const m = applyVerifiedWeather(planMorning());
    expect(lateBy(m)).toBeGreaterThan(0);
    const shorter = reviseMorning(m, "make my workout shorter");
    expect(shorter.ok && lateBy(shorter.result)).toBeLessThanOrEqual(0);
    const earlier = reviseMorning(m, "wake up at 5:45");
    expect(earlier.ok && earlier.result.wake).toBe(345);
    expect(reviseMorning(m, "skip coffee").ok).toBe(true);
    expect(reviseMorning(m, "make the commute shorter").ok).toBe(false);
    expect(reviseMorning(m, "paint it blue").ok).toBe(false);
  });
  it("workout time follows the morning", () => {
    expect(workoutMinutes(planMorning({ workStart: 540 }))).toBeGreaterThan(workoutMinutes(planMorning({ workStart: 510 })));
    expect(arrival(planMorning())).toBeLessThan(540);
  });
});

describe("workout", () => {
  it("only uses your equipment and fits your time", () => {
    const plan = planWorkout({ goal: "muscle", part: "chest", equipment: ["dumbbells"], minutes: 30 });
    expect(plan.length).toBeGreaterThanOrEqual(2);
    expect(plan.every((e) => e.part === "chest")).toBe(true);
    expect(plan.some((e) => e.name.includes("Barbell"))).toBe(false);
    expect(estimateMinutes(plan)).toBeLessThanOrEqual(30);
  });
  it("replaces with the same muscle and kit; organises your own list", () => {
    const p = { goal: "fitness" as const, part: "legs" as const, equipment: [], minutes: 20 };
    const plan = planWorkout(p);
    const r = replacement(plan, 0, p);
    expect(r?.part).toBe("legs");
    expect(plan.map((e) => e.id)).not.toContain(r?.id);
    const own = organiseOwn(["squats", "my secret move"], p);
    expect(own[0]!.name).toBe("Bodyweight squats");
    expect(own[1]!.name).toBe("my secret move");
  });
});

describe("wardrobe", () => {
  it("only picks what you own, and dresses for rain", () => {
    const w: Wardrobe = { tshirt: ["red"], shirt: ["white"], jeans: ["blue"], shorts: ["beige"], jacket: ["black"], shoes: ["black"] };
    const o = pickOutfit(w, { rain: true, tempC: 13, work: true }, "thoughtful")!;
    expect(o.bottom.type).not.toBe("shorts");
    expect(o.outer?.type).toBe("jacket");
    expect(missingBasics({ tshirt: ["red"] })).toEqual(["bottom", "shoes"]);
  });
  it("the thoughtful model weighs colour, the quick one doesn't", () => {
    const w: Wardrobe = { tshirt: ["red", "white"], trousers: ["green"], shoes: ["black"] };
    const c = { rain: false, tempC: 22, work: false };
    expect(pickOutfit(w, c, "quick")!.top.color).toBe("red");
    expect(pickOutfit(w, c, "thoughtful")!.top.color).toBe("white");
    expect(pickOutfit(DEFAULT_WARDROBE, c, "thoughtful")).not.toBeNull();
  });
});

describe("kitchen", () => {
  it("parses what you have, including amounts and unknown words", () => {
    const { items, unknown } = parseIngredients("3 eggs, 500ml milk, some oats, peanut butter and unicorn dust");
    expect(items.eggs).toBe(3);
    expect(items.milk).toBe(500);
    expect(items.oats).toBe(500);
    expect(items.peanutbutter).toBeGreaterThan(0);
    expect(items.butter).toBeUndefined();
    expect(unknown).toContain("unicorn dust");
  });
  it("picks a breakfast you can make, and adapts when something runs out", () => {
    const inv = parseIngredients("6 eggs, bread, butter, spinach, cheese, oil, tomatoes").items;
    const best = rankBreakfasts({ diet: [], traits: ["protein"], minutes: 20, protein: true }, inv)[0]!;
    expect(Object.keys(best.missing)).toHaveLength(0);
    const gone = best.recipe.fragile;
    const after = takeFrom(inv, { [gone]: inv[gone] ?? 0 });
    const a = adapt(best.recipe, gone, after, []);
    expect(a.kind).not.toBe("none");
    if (a.kind !== "none") expect(a.recipe.ingredients[gone]).toBeUndefined();
    expect(new Set(BREAKFASTS.map((b) => b.fragile)).size).toBeGreaterThan(5);
  });
  it("scales and deducts", () => {
    expect(scale({ eggs: 2 }, 3).eggs).toBe(6);
    expect(takeFrom({ eggs: 6 }, { eggs: 6 }).eggs).toBeUndefined();
  });
});

describe("dinner and the cooking skill", () => {
  it("understands modifications and respects the diet", () => {
    const r = adjustPrefs(DEFAULT_PREFS, "make it vegetarian, less spicy and no onions");
    expect("prefs" in r).toBe(true);
    if (!("prefs" in r)) return;
    const curry = buildDinner(DISHES.find((d) => d.id === "curry")!, r.prefs);
    expect(curry.ingredients.chicken).toBeUndefined();
    expect(curry.ingredients.onion).toBeUndefined();
    expect("ask" in adjustPrefs(DEFAULT_PREFS, "sing me a song")).toBe(true);
  });
  it("loads only the rules a dish needs", () => {
    const skill = skillFrom({ ...DEFAULT_PREFS, spice: 0, avoid: ["onion"] });
    const omelette = DISHES.find((d) => d.id === "omelette")!;
    const { loaded, skipped } = rulesFor(skill, omelette);
    expect(skipped.map((r) => r.id)).toEqual(expect.arrayContaining(["spice", "avoid-onion"]));
    expect(loaded.map((r) => r.id)).toContain("time");
    expect("ask" in chooseDish("sushi", {}, DEFAULT_PREFS)).toBe(true);
  });
});

describe("task manager and the bug", () => {
  it("keeps tasks when features are added", () => {
    const t = tasksFromDay(540);
    const withP = applyFeatures(t, { deadlines: true, priorities: true, colours: true, sortByDue: false, counter: false });
    expect(withP).toHaveLength(t.length);
    expect(withP.every((x) => x.priority)).toBe(true);
    expect(readRequest("a to-do list with due dates and colours, and reminders").features).toEqual(expect.arrayContaining(["deadlines", "colours", "priorities"]));
    expect(readRequest("with reminders").unsupported.length).toBeGreaterThan(0);
  });
  it("the bug loses finished tasks on refresh; the fix keeps them; the check catches it", () => {
    const t = tasksFromDay(540).map((x, i) => ({ ...x, done: i === 0 }));
    expect(refresh(t, true)[0]!.done).toBe(false);
    expect(refresh(t, false)[0]!.done).toBe(true);
    expect(regressionCheck(true).pass).toBe(false);
    expect(regressionCheck(false).pass).toBe(true);
    expect(readBugReport("finished tasks come back after I refresh").ok).toBe(true);
    expect(readBugReport("it's broken").ok).toBe(false);
  });
});

describe("routes", () => {
  it("live data changes the best route; an incident reroutes", () => {
    expect(rankRoutes(NO_DATA)[0]!.id).toBe("highway");
    expect(rankRoutes({ traffic: true, rain: false, closed: [] })[0]!.id).toBe("river");
    expect(rankRoutes({ traffic: true, rain: true, closed: [] })[0]!.id).toBe("city");
    const c = { traffic: true, rain: true, closed: [] as string[] };
    const best = shortestPath("work", "home", c)!;
    const closed = incidentOn(best.nodes);
    const re = shortestPath("work", "home", { ...c, closed: [closed] })!;
    expect(re.nodes.join()).not.toBe(best.nodes.join());
    expect(viaStop("market", { ...c, closed: [closed] })!.nodes).toContain("market");
  });
});

describe("maze", () => {
  it("is solvable and rounds are comparable", () => {
    const lengths = ROUND_SEEDS.map((s) => solve(makeMaze(s), START).length);
    for (const l of lengths) expect(l).toBeGreaterThan(8);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(8);
    const a = { seconds: 30, moves: 20, hints: 0, optimal: 16 };
    expect(compare(a, { ...a, seconds: 31 }).time).toBe("similar");
    expect(compare(a, { ...a, seconds: 15 }).time).toBe("better");
  });
});

describe("tomorrow's routine", () => {
  it("respects what you turned off and what needs approval", () => {
    const lines = buildRoutine(
      { keep: { game: false }, access: { location: false }, approval: { meals: false }, forget: [] },
      { wake: "6:00 AM", workStart: "9:00 AM", workoutMinutes: 40, diet: ["vegetarian"], skillName: "my-cooking" },
    );
    expect(lines.find((l) => l.id === "game")!.mode).toBe("you");
    expect(lines.find((l) => l.id === "travel")!.text).toContain("can't see");
    expect(lines.find((l) => l.id === "cooking")!.mode).toBe("ai");
    expect(lines.find((l) => l.id === "morning")!.mode).toBe("approve");
  });
  it("day state survives bad storage", () => {
    expect(parseDay("{oops").version).toBe(1);
    expect(parseDay(JSON.stringify({ version: 9 })).g01).toBeUndefined();
  });
});

describe("the breakfast agent loop", () => {
  it("works around the missing ingredient with a common kitchen, or switches recipe", async () => {
    const { BREAKFASTS, adapt, parseIngredients, takeFrom } = await import("@/sim/kitchen");
    const inv = parseIngredients("6 eggs, bread, butter, spinach, cheese and tomatoes").items;
    const scrambled = BREAKFASTS.find((r) => r.id === "scrambled")!;
    const r = adapt(scrambled, "butter", takeFrom(inv, { butter: inv.butter ?? 0 }), []);
    expect(r.kind).toBe("switch");
    expect(r.kind !== "none" && r.recipe.ingredients.butter).toBeFalsy();
  });

  it("asks for help instead of pretending when nothing can be made", async () => {
    const { BREAKFASTS, adapt } = await import("@/sim/kitchen");
    const r = adapt(BREAKFASTS.find((x) => x.id === "scrambled")!, "butter", { eggs: 2 }, []);
    expect(r.kind).toBe("none");
    expect(r.log.at(-1)).toMatch(/needs your help/);
  });
});

describe("everyday wording", () => {
  it("counts and lists read naturally", async () => {
    const { plural, listing } = await import("@/sim/text");
    const { amount } = await import("@/sim/kitchen");
    expect(plural(1, "hint")).toBe("1 hint");
    expect(plural(3, "hint")).toBe("3 hints");
    expect(listing(["City centre", "Market", "Park"])).toBe("City centre, Market and Park");
    expect(amount("tomato", 1)).toBe("1 tomato");
    expect(amount("tomato", 3)).toBe("3 tomatoes");
  });
});
