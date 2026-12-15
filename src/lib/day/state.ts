/**
 * Your day: the decisions and things you make in each gallery, kept in this browser.
 * Every gallery reads earlier galleries through the selectors below, which fall back to
 * sensible defaults — so any gallery can be visited first.
 */
import type { CookPrefs, CookingSkill, DinnerRecipe } from "@/sim/cook";
import { DEFAULT_PREFS } from "@/sim/cook";
import type { BreakfastGoal, Diet, Inventory, Recipe, Substitution } from "@/sim/kitchen";
import { BREAKFASTS } from "@/sim/kitchen";
import type { RoundResult } from "@/sim/maze";
import type { NodeId } from "@/sim/route";
import { GUESSED_WEATHER, planMorning, WEATHER_APP, workoutMinutes, type HabitId, type Morning, type Weather } from "@/sim/schedule";
import type { AppConfig, Task } from "@/sim/tasks";
import { NO_FEATURES, tasksFromDay } from "@/sim/tasks";
import type { Equip, Exercise, Goal, Intensity, Part } from "@/sim/workout";
import { DEFAULT_WARDROBE, type Outfit, type Wardrobe } from "@/sim/wardrobe";

export const DAY_KEY = "ai-museum:day";
export const DAY_VERSION = 1;

export interface DayState {
  version: typeof DAY_VERSION;
  g01?: { request?: string; first?: Morning; habits?: HabitId[]; commute?: number; personal?: Morning; checked?: boolean; verified?: Morning; final?: Morning; approved?: boolean };
  g02?: { mode?: "own" | "ai"; own?: string[]; goal?: Goal; part?: Part; equipment?: Equip[]; minutes?: number; plan?: Exercise[]; edited?: Exercise[]; intensity?: Intensity; final?: Exercise[]; approved?: boolean };
  g03?: { wardrobe?: Wardrobe; catalogued?: boolean; outfit?: Outfit; quick?: Outfit; thoughtful?: Outfit; chosen?: "quick" | "thoughtful"; final?: Outfit; finalised?: boolean };
  g04?: { goal?: BreakfastGoal; inventory?: Inventory; unknown?: string[]; recipe?: Recipe; gone?: string; adapted?: Recipe; substitution?: Substitution; adaptLog?: string[]; servings?: number; done?: boolean };
  g05?: { request?: string; config?: AppConfig; tasks?: Task[]; built?: boolean; instructions?: string[]; saved?: boolean };
  g06?: { reported?: boolean; reproduced?: boolean; planned?: boolean; onlySaving?: boolean; fixed?: boolean; tasks?: Task[]; check?: boolean; caught?: boolean };
  g07?: { asked?: boolean; connected?: { maps?: boolean; weather?: boolean; groceries?: boolean }; route?: NodeId[]; closed?: string[]; rerouted?: NodeId[]; minutes?: number; dinner?: string; bought?: Inventory; inventory?: Inventory; done?: boolean };
  g08?: { request?: string; prefs?: CookPrefs; recipe?: DinnerRecipe; adjusted?: DinnerRecipe; skill?: CookingSkill; saved?: boolean; second?: DinnerRecipe; inventory?: Inventory; done?: boolean };
  g09?: { r1?: RoundResult; r2?: RoundResult; method?: "plan" | "hints" | "none"; r3?: RoundResult; compared?: boolean };
  g10?: { reviewed?: boolean; keep?: Record<string, boolean>; access?: Record<string, boolean>; approval?: Record<string, boolean>; forget?: string[]; boundariesSaved?: boolean; routine?: string[]; final?: boolean };
}

export function emptyDay(): DayState {
  return { version: DAY_VERSION };
}

export function parseDay(raw: string | null): DayState {
  if (!raw) return emptyDay();
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object" || (v as { version?: unknown }).version !== DAY_VERSION) return emptyDay();
    return v as DayState;
  } catch {
    return emptyDay();
  }
}

/* ---------------- Selectors with defaults ---------------- */

export function morningOf(d: DayState): Morning {
  return d.g01?.final ?? d.g01?.verified ?? d.g01?.personal ?? d.g01?.first ?? planMorning();
}

/** Verified weather if you checked it; otherwise what the weather app would have said. */
export function weatherOf(d: DayState): Weather {
  const m = morningOf(d);
  return m.weatherVerified ? m.weather : d.g01 ? (d.g01.checked ? WEATHER_APP : GUESSED_WEATHER) : WEATHER_APP;
}

export function workoutTimeOf(d: DayState): number {
  return workoutMinutes(morningOf(d)) || 45;
}

export function workoutOf(d: DayState): { goal: Goal; part: Part; minutes: number; plan?: Exercise[] } {
  const g = d.g02;
  return { goal: g?.goal ?? "fitness", part: g?.part ?? "legs", minutes: g?.minutes ?? workoutTimeOf(d), plan: g?.final ?? g?.edited ?? g?.plan };
}

export function wardrobeOf(d: DayState): Wardrobe {
  return d.g03?.wardrobe ?? DEFAULT_WARDROBE;
}

export function dietOf(d: DayState): Diet[] {
  return d.g04?.goal?.diet ?? d.g08?.prefs?.diet ?? [];
}

export const DEFAULT_KITCHEN: Inventory = { eggs: 6, bread: 8, milk: 1000, oats: 400, banana: 3, butter: 200, cheese: 150, spinach: 100, tomato: 3, oil: 20, honey: 10, rice: 500, onion: 2, garlic: 6 };

/** The kitchen after breakfast (or the default kitchen if you skipped it). */
export function kitchenAfterBreakfast(d: DayState): Inventory {
  return d.g04?.done ? (d.g04.inventory ?? DEFAULT_KITCHEN) : (d.g04?.inventory ?? DEFAULT_KITCHEN);
}

/** The kitchen after the grocery run. */
export function kitchenAfterShopping(d: DayState): Inventory {
  return d.g07?.inventory ?? kitchenAfterBreakfast(d);
}

export function breakfastOf(d: DayState): Recipe {
  return d.g04?.adapted ?? d.g04?.recipe ?? BREAKFASTS[0]!;
}

export function tasksOf(d: DayState): { tasks: Task[]; config: AppConfig } {
  return { tasks: d.g05?.tasks ?? tasksFromDay(morningOf(d).workStart), config: d.g05?.config ?? { ...NO_FEATURES, deadlines: true } };
}

export function cookPrefsOf(d: DayState): CookPrefs {
  return d.g08?.prefs ?? { ...DEFAULT_PREFS, diet: dietOf(d) };
}
