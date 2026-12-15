"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { DEFAULT_KITCHEN, morningOf, workoutOf } from "@/lib/day/state";
import {
  adapt,
  amount,
  BREAKFASTS,
  DIETS,
  INGREDIENTS,
  missing,
  parseIngredients,
  rankBreakfasts,
  scale,
  TRAITS,
  takeFrom,
  type BreakfastGoal,
  type Diet,
  type IngredientId,
  type Inventory,
  type Recipe,
  type Trait,
} from "@/sim/kitchen";
import { fmtDuration } from "@/sim/text";
import { PARTS } from "@/sim/workout";
import { Ask, Chip, Field, Go, Note, Says, Stepper, Steps, useReveal, You, type ExhibitProps } from "./kit";

export function Fridge({ inv, highlight = [], gone }: { inv: Inventory; highlight?: IngredientId[]; gone?: IngredientId }) {
  const ids = Object.keys(inv) as IngredientId[];
  return (
    <div className="max-w-3xl rounded-[18px] border border-line/70 p-5" aria-label="Kitchen inventory" data-fridge>
      {ids.length === 0 && !gone ? (
        <p className="text-ivory-mute">Empty</p>
      ) : (
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {ids.map((id) => (
            <li key={id} className={cn("text-sm", highlight.includes(id) ? "text-accent" : "text-ivory-dim")} data-item={id} data-qty={inv[id]}>
              {amount(id, inv[id]!)}
            </li>
          ))}
          {gone && (
            <li className="text-sm text-ivory-mute line-through" data-gone={gone}>
              {INGREDIENTS[gone].name.toLowerCase()}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function RecipeView({ recipe, servings = 1, changed = [] }: { recipe: Recipe; servings?: number; changed?: IngredientId[] }) {
  const ings = scale(recipe.ingredients, servings);
  return (
    <div className="max-w-2xl space-y-4" data-recipe={recipe.id}>
      <h2 className="font-display text-3xl text-ivory">{recipe.name}</h2>
      <p className="font-mono text-xs text-ivory-mute">{fmtDuration(recipe.minutes)}</p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {(Object.keys(ings) as IngredientId[]).map((id) => (
          <li key={id} className={cn("text-sm", changed.includes(id) ? "text-accent" : "text-ivory-dim")} data-ingredient={id} data-qty={ings[id]}>
            {amount(id, ings[id]!)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* 1 — What's for breakfast? */
export function E1({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g04;
  const w = workoutOf(d);
  const breakfastMinutes = morningOf(d).blocks.find((b) => b.id === "breakfast")?.minutes ?? 20;
  const [diet, setDiet] = useState<Diet[]>(g?.goal?.diet ?? []);
  const [traits, setTraits] = useState<Trait[]>(g?.goal?.traits ?? []);
  const protein = w.goal === "strength" || w.goal === "muscle";
  const goal = g?.goal;
  return (
    <div className="space-y-8">
      <ul className="space-y-1 text-ivory-dim" data-inputs>
        <li>
          After your workout: {PARTS[w.part].toLowerCase()}, {w.minutes} min{protein ? " — protein will help" : ""}
        </li>
        <li>Time for breakfast: {breakfastMinutes} min</li>
      </ul>
      <Field label="I eat">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DIETS) as Diet[]).map((x) => (
            <Chip key={x} on={diet.includes(x)} onClick={() => setDiet((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]))}>
              {DIETS[x]}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="I'd like something">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(TRAITS) as Trait[]).map((x) => (
            <Chip key={x} on={traits.includes(x)} onClick={() => setTraits((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]))}>
              {TRAITS[x]}
            </Chip>
          ))}
        </div>
      </Field>
      <Go
        onClick={() => {
          day.set("g04", { goal: { diet, traits, minutes: breakfastMinutes, protein }, recipe: undefined, adapted: undefined, done: false });
          onDone();
        }}
      >
        Give the agent its goal
      </Go>
      {goal && (
        <Says>
          Goal: make a {[...goal.traits.map((t) => TRAITS[t].toLowerCase()), ...goal.diet.map((x) => DIETS[x].toLowerCase())].join(", ") || "good"} breakfast{goal.protein && !goal.traits.includes("protein") ? " with some protein" : ""} in {goal.minutes} minutes, from what&apos;s at home.
        </Says>
      )}
    </div>
  );
}

/* 2 — Open the fridge */
export function E2({ onDone }: ExhibitProps) {
  const g = useDay().g04;
  const goal: BreakfastGoal = g?.goal ?? { diet: [], traits: [], minutes: 20, protein: false };
  const [inv, setInv] = useState<Inventory>(g?.inventory ?? {});
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const [running, setRunning] = useState(!!g?.recipe);
  const ranked = rankBreakfasts(goal, inv);
  const best = ranked[0];
  const log = best
    ? [
        `Opened the kitchen inventory: ${Object.keys(inv).length} ingredients.`,
        `Searched ${BREAKFASTS.length} breakfast recipes that fit your goal.`,
        Object.keys(best.missing).length ? `Closest match: ${best.recipe.name} — missing ${(Object.keys(best.missing) as IngredientId[]).map((i) => INGREDIENTS[i].name.toLowerCase()).join(", ")}.` : `Picked ${best.recipe.name}: you have everything.`,
      ]
    : ["Opened the kitchen inventory.", "No recipe fits your goal yet."];
  const shown = useReveal(log.length, running);
  useEffect(() => {
    if (running && shown === log.length && best && Object.keys(best.missing).length === 0 && !g?.recipe) {
      day.set("g04", { recipe: best.recipe, inventory: inv, adapted: undefined, done: false });
      onDone();
    }
  }, [running, shown, log.length, best, g?.recipe, inv, onDone]);
  return (
    <div className="space-y-8">
      <Ask
        label="Tell the agent what's in your kitchen"
        placeholder="What's in your kitchen?"
        suggestions={["6 eggs, bread, butter, spinach, cheese and tomatoes", "oats, 1 litre milk, 3 bananas, honey, yogurt"]}
        onAsk={(text) => {
          const r = parseIngredients(text);
          const n = Object.keys(r.items).length;
          setSaid({
            you: text,
            ai: n ? `Added ${n} ingredient${n === 1 ? "" : "s"}.${r.unknown.length ? ` I didn't recognise: ${r.unknown.join(", ")}.` : ""}` : "I couldn't find any ingredients there. Try “2 eggs, bread, milk”.",
          });
          if (n) {
            setInv((x) => {
              const next = { ...x };
              for (const [k, v] of Object.entries(r.items) as [IngredientId, number][]) next[k] = (next[k] ?? 0) + v;
              return next;
            });
            setRunning(false);
            day.set("g04", { recipe: undefined });
          }
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      <Fridge inv={inv} />
      {Object.keys(inv).length > 0 && (!running || (shown === log.length && !g?.recipe)) && (
        <Go
          onClick={() => {
            setRunning(false);
            setTimeout(() => setRunning(true), 0);
          }}
        >
          Find a breakfast
        </Go>
      )}
      {running && <Steps items={log} shown={shown} />}
      {running && shown === log.length && best && Object.keys(best.missing).length > 0 && <Note>Tell the agent about a few more ingredients, then try again.</Note>}
      {g?.recipe && shown === log.length && <RecipeView recipe={g.recipe} />}
    </div>
  );
}

/** Take the first of the recipe's ingredients (perishable one first) that the agent can work around. */
function runOut(recipe: Recipe, inv0: Inventory, diet: Diet[]) {
  const order = [recipe.fragile, ...(Object.keys(recipe.ingredients) as IngredientId[]).filter((i) => i !== recipe.fragile)];
  let first: { gone: IngredientId; invNow: Inventory; result: ReturnType<typeof adapt> } | null = null;
  for (const gone of order) {
    const invNow = takeFrom(inv0, { [gone]: inv0[gone] ?? 0 });
    const result = adapt(recipe, gone, invNow, diet);
    first ??= { gone, invNow, result };
    if (result.kind !== "none") return { gone, invNow, result };
  }
  return first!;
}

/* 3 — We're out of something */
export function E3({ onDone }: ExhibitProps) {
  const g = useDay().g04;
  const recipe = g?.recipe ?? BREAKFASTS[1]!;
  const inv0 = g?.inventory ?? DEFAULT_KITCHEN;
  const diet = g?.goal?.diet ?? [];
  // What runs out depends on your recipe: its most perishable ingredient, unless the agent could
  // do nothing about that — then another of its ingredients.
  const { gone, invNow, result } = runOut(recipe, inv0, diet);
  const [running, setRunning] = useState(!!g?.adaptLog);
  const shown = useReveal(result.log.length, running);
  const finished = running && shown === result.log.length;
  const solved = result.kind !== "none";
  useEffect(() => {
    if (finished && solved && !g?.adaptLog) {
      day.set("g04", {
        gone,
        inventory: invNow,
        adaptLog: result.log,
        adapted: "recipe" in result ? result.recipe : recipe,
        substitution: result.kind === "substitute" ? result.substitution : undefined,
        done: false,
      });
      onDone();
    }
  }, [finished, solved, g?.adaptLog, gone, invNow, result, recipe, onDone]);
  const changed = result.kind === "substitute" ? [result.substitution.to] : [];
  return (
    <div className="space-y-8">
      <Says>Plan: {recipe.name}. But you used the last of the {INGREDIENTS[gone].name.toLowerCase()} yesterday.</Says>
      <Fridge inv={invNow} gone={gone} />
      {!running && <Go onClick={() => setRunning(true)}>Let the agent handle it</Go>}
      {running && <Steps items={result.log} shown={shown} />}
      {finished && result.kind !== "none" && <RecipeView recipe={result.recipe} changed={changed} />}
      {finished && !solved && (
        <div className="space-y-4">
          <Says>I can&apos;t finish this goal on my own. Could you get some {INGREDIENTS[gone].name.toLowerCase()}?</Says>
          {!g?.adaptLog && (
            <Go
              onClick={() => {
                day.set("g04", { gone, inventory: inv0, adaptLog: [...result.log, `You got more ${INGREDIENTS[gone].name.toLowerCase()}.`], adapted: recipe, substitution: undefined, done: false });
                onDone();
              }}
            >
              I&apos;ll get some
            </Go>
          )}
        </div>
      )}
    </div>
  );
}

/* 4 — Breakfast is ready */
export function E4({ onDone }: ExhibitProps) {
  const g = useDay().g04;
  const recipe = g?.adapted ?? g?.recipe ?? BREAKFASTS[1]!;
  const inv = g?.inventory ?? DEFAULT_KITCHEN;
  const reduce = useReducedMotion();
  const [servings, setServings] = useState(g?.servings ?? 1);
  const [left, setLeft] = useState<number | null>(null);
  const [fast, setFast] = useState(false);
  const total = recipe.minutes * 60;
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft((s) => Math.max(0, (s ?? 0) - (fast || reduce ? 60 : 1))), fast || reduce ? 50 : 1000);
    return () => clearTimeout(t);
  }, [left, fast, reduce]);
  const short = missing(recipe.ingredients, inv, servings);
  const cooked = left === 0;
  const done = !!g?.done;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm text-ivory-mute">Servings</span>
        <Stepper label="Servings" value={servings} min={1} max={4} onChange={setServings} />
      </div>
      <RecipeView recipe={recipe} servings={servings} />
      {Object.keys(short).length > 0 && <Note>Not enough for {servings}: short of {(Object.keys(short) as IngredientId[]).map((i) => amount(i, short[i]!)).join(", ")}.</Note>}
      <ol className="max-w-2xl list-decimal space-y-2 pl-5 text-ivory-dim">
        {recipe.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {!done && (
        <div className="space-y-4">
          <p className="font-mono text-4xl text-ivory" aria-live="polite" data-timer={left ?? total}>
            {mmss(left ?? total)}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {left === null && <Go onClick={() => setLeft(total)}>Start cooking</Go>}
            {left !== null && !cooked && (
              <label className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-dim">
                <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                Speed up time
              </label>
            )}
            {cooked && (
              <Go
                disabled={Object.keys(short).length > 0}
                onClick={() => {
                  day.set("g04", { servings, done: true, inventory: takeFrom(inv, scale(recipe.ingredients, servings)) });
                  onDone();
                }}
              >
                Serve breakfast
              </Go>
            )}
          </div>
        </div>
      )}
      {done && (
        <>
          <Says>Breakfast served. The kitchen is updated:</Says>
          <Fridge inv={g?.inventory ?? {}} />
        </>
      )}
    </div>
  );
}
