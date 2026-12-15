"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { cookPrefsOf, kitchenAfterShopping } from "@/lib/day/state";
import { adjustPrefs, buildDinner, chooseDish, prefsFrom, rulesFor, skillFrom, skillMatches, SPICE, STYLES, type CookPrefs, type CookingSkill, type DinnerRecipe, type Spice, type Style } from "@/sim/cook";
import { amount, DIETS, DISHES, missing, takeFrom, type Diet, type IngredientId } from "@/sim/kitchen";
import { fmtDuration } from "@/sim/text";
import { Ask, Choice, Chip, Field, Go, Note, Says, Stepper, You, type ExhibitProps } from "./kit";
import { Fridge } from "./g04";

function Dinner({ r, before }: { r: DinnerRecipe; before?: DinnerRecipe }) {
  const changedIng = (k: IngredientId) => !!before && before.ingredients[k] !== r.ingredients[k];
  const newStep = (s: string) => !!before && !before.steps.includes(s);
  return (
    <div className="max-w-2xl space-y-4" data-dinner={r.dishId}>
      <h2 className={cn("font-display text-3xl", before && before.name !== r.name ? "text-accent" : "text-ivory")}>{r.name}</h2>
      <p className={cn("font-mono text-xs", before && before.minutes !== r.minutes ? "text-accent" : "text-ivory-mute")}>
        {fmtDuration(r.minutes)} · serves {r.servings}
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {(Object.keys(r.ingredients) as IngredientId[]).map((k) => (
          <li key={k} className={cn("text-sm", changedIng(k) ? "text-accent" : "text-ivory-dim")} data-ingredient={k}>
            {amount(k, r.ingredients[k]!)}
          </li>
        ))}
      </ul>
      <ol className="list-decimal space-y-1 pl-5">
        {r.steps.map((s) => (
          <li key={s} className={newStep(s) ? "text-accent" : "text-ivory-dim"}>
            {s}
          </li>
        ))}
      </ol>
      {r.notes.length > 0 && <p className="text-sm text-ivory-mute">{r.notes.join(" ")}</p>}
    </div>
  );
}

/* 1 — Let's cook */
export function E1({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g08;
  const inv = kitchenAfterShopping(d);
  const prefs = cookPrefsOf(d);
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const r = g?.recipe;
  const suggestion = d.g07?.dinner ? `Let's make the ${DISHES.find((x) => x.id === d.g07!.dinner)?.name.toLowerCase()}` : "What can I cook tonight?";
  return (
    <div className="space-y-8">
      <Fridge inv={inv} highlight={Object.keys(d.g07?.bought ?? {}) as IngredientId[]} />
      <Ask
        label="Ask for a dinner recipe"
        placeholder="What should we cook?"
        suggestions={[suggestion, "Something quick tonight"]}
        onAsk={(text) => {
          const c = chooseDish(text.length < 4 ? "dinner" : text, inv, prefs);
          if ("ask" in c) {
            setSaid({ you: text, ai: c.ask });
            return;
          }
          const rec = buildDinner(c.dish, prefs, 2);
          const short = Object.keys(missing(rec.ingredients, inv)).length;
          setSaid({ you: text, ai: `${rec.name} for two${prefs.diet.length ? `, ${prefs.diet.map((x) => DIETS[x].toLowerCase()).join(" and ")} as you like it` : ""}.${short ? ` You're short of ${short} ingredient${short === 1 ? "" : "s"} — I'll keep it simple.` : " You have everything."}` });
          day.set("g08", { request: text, prefs, recipe: rec, adjusted: undefined, skill: undefined, saved: false, second: undefined, done: false });
          onDone();
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {r && <Dinner r={r} />}
    </div>
  );
}

/* 2 — That's not how I like it */
export function E2({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g08;
  const base = g?.recipe ?? buildDinner(DISHES[0]!, cookPrefsOf(d), 2);
  const dish = DISHES.find((x) => x.id === base.dishId)!;
  const [prefs, setPrefs] = useState<CookPrefs>(g?.prefs ?? cookPrefsOf(d));
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const current = buildDinner(dish, prefs, 2);
  const commit = (p: CookPrefs) => {
    setPrefs(p);
    day.set("g08", { prefs: p, adjusted: buildDinner(dish, p, 2), skill: undefined, saved: false });
    onDone();
  };
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Spice">
          <Choice label="Spice" value={String(prefs.spice)} options={SPICE.map((s, i) => [String(i), s] as [string, string])} onChange={(v) => commit({ ...prefs, spice: Number(v) as Spice })} />
        </Field>
        <Field label="Cooking style">
          <Choice label="Cooking style" value={prefs.style} options={Object.entries(STYLES) as [Style, string][]} onChange={(v) => commit({ ...prefs, style: v })} />
        </Field>
        <Field label="Diet">
          <div className="flex flex-wrap gap-2">
            {(["vegetarian", "vegan", "dairy-free", "gluten-free"] as Diet[]).map((x) => (
              <Chip key={x} on={prefs.diet.includes(x)} onClick={() => commit({ ...prefs, diet: prefs.diet.includes(x) ? prefs.diet.filter((y) => y !== x) : [...prefs.diet, x] })}>
                {DIETS[x]}
              </Chip>
            ))}
          </div>
        </Field>
        <Field label="Ready within">
          <Stepper label="Minutes" value={prefs.maxMinutes} min={15} max={60} step={5} onChange={(v) => commit({ ...prefs, maxMinutes: v })} format={(v) => `${v} min`} />
        </Field>
      </div>
      <Ask
        label="Ask for a change"
        placeholder="Or just say it…"
        suggestions={["Less spicy, and no onions", "Make it vegan"]}
        onAsk={(text) => {
          const r = adjustPrefs(prefs, text);
          if ("ask" in r) {
            setSaid({ you: text, ai: r.ask });
            return;
          }
          setSaid({ you: text, ai: `Done: ${r.said.join(" ")}` });
          commit(r.prefs);
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      <Dinner r={current} before={base} />
    </div>
  );
}

/* 3 — Remember my recipe */
export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g08;
  const [skill, setSkill] = useState<CookingSkill>(g?.skill ?? skillFrom(g?.prefs ?? cookPrefsOf(d)));
  const [line, setLine] = useState("");
  return (
    <div className="space-y-8">
      <div className="max-w-2xl space-y-4" data-skill>
        <p className="font-mono text-sm text-ivory-mute">skills/{skill.name}/SKILL.md</p>
        <p className="text-ivory">
          <span className="text-ivory-mute">When to use: </span>
          {skill.description}
        </p>
        <ul className="space-y-1 border-l-2 border-accent/60 pl-5">
          {skill.rules.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 text-ivory-dim" data-rule={r.id}>
              {r.text}
              <button type="button" aria-label={`Remove: ${r.text}`} onClick={() => setSkill((s) => ({ ...s, rules: s.rules.filter((x) => x.id !== r.id) }))} className="h-9 w-9 rounded-full text-ivory-mute hover:bg-ivory/[0.06] hover:text-ivory">
                ✕
              </button>
            </li>
          ))}
        </ul>
        <form
          className="flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!line.trim()) return;
            setSkill((s) => ({ ...s, rules: [...s.rules, { id: `own-${s.rules.length}`, text: line.trim(), when: "always" }] }));
            setLine("");
          }}
        >
          <label htmlFor="rule" className="sr-only">
            Add an instruction
          </label>
          <input id="rule" value={line} onChange={(e) => setLine(e.target.value)} placeholder="Add an instruction…" className="min-h-11 flex-1 rounded-full border border-line bg-ink-900 px-4 text-ivory placeholder:text-ivory-mute focus:border-accent" />
          <button type="submit" className="min-h-11 rounded-full border border-line px-4 text-sm text-ivory-dim hover:text-ivory">
            Add
          </button>
        </form>
      </div>
      <Go
        onClick={() => {
          day.set("g08", { skill, saved: true, prefs: prefsFrom(skill, g?.prefs ?? cookPrefsOf(d)) });
          onDone();
        }}
      >
        Save my cooking skill
      </Go>
      {g?.saved && <Says>Saved. I&apos;ll use it whenever you ask me to cook — you won&apos;t have to repeat yourself.</Says>}
    </div>
  );
}

/* 4 — Try something different */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g08;
  const skill = g?.skill ?? skillFrom(cookPrefsOf(d));
  const inv = g?.inventory ?? kitchenAfterShopping(d);
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const [rules, setRules] = useState<ReturnType<typeof rulesFor> | null>(null);
  const second = g?.second;
  const used = second ? missing(second.ingredients, {}) : {};
  return (
    <div className="space-y-8">
      {!g?.done && (
        <Ask
          label="Ask for another dish"
          placeholder="What else could we cook?"
          suggestions={DISHES.filter((x) => x.id !== g?.recipe?.dishId)
            .slice(0, 3)
            .map((x) => `How about ${x.name.toLowerCase()}?`)}
          onAsk={(text) => {
            const c = chooseDish(text, inv, prefsFrom(skill));
            if ("ask" in c) {
              setSaid({ you: text, ai: c.ask });
              setRules(null);
              return;
            }
            if (!skillMatches(skill, text)) {
              setSaid({ you: text, ai: "That doesn't sound like cooking, so I didn't open your skill." });
              return;
            }
            const rr = rulesFor(skill, c.dish);
            const rec = buildDinner(c.dish, prefsFrom(skill), 2);
            setRules(rr);
            setSaid({ you: text, ai: `Using your “${skill.name}” skill: ${rec.name}.` });
            day.set("g08", { second: rec });
            onDone();
          }}
        />
      )}
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {rules && (
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2" data-loaded>
          <div>
            <p className="text-sm text-ivory-mute">Read for this dish</p>
            <ul className="mt-2 space-y-1 text-ivory">
              {rules.loaded.map((r) => (
                <li key={r.id} data-loaded-rule={r.id}>
                  ✓ {r.text}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm text-ivory-mute">Not needed, not read</p>
            <ul className="mt-2 space-y-1 text-ivory-mute">
              {rules.skipped.length ? rules.skipped.map((r) => <li key={r.id}>{r.text}</li>) : <li>—</li>}
            </ul>
          </div>
        </div>
      )}
      {second && (
        <>
          <Dinner r={second} />
          {!g?.done && (
            <Go
              onClick={() => {
                const left = takeFrom(inv, used);
                day.set("g08", { inventory: left, done: true });
                onDone();
              }}
            >
              Cook it
            </Go>
          )}
          {g?.done && (
            <>
              <Says>Dinner&apos;s ready. The kitchen is updated.</Says>
              <Fridge inv={g.inventory ?? {}} />
            </>
          )}
        </>
      )}
      {!second && <Note>You won&apos;t need to repeat your preferences.</Note>}
    </div>
  );
}
