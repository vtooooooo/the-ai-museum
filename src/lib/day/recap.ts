import { breakfastOf, morningOf, workoutOf, type DayState } from "./state";
import { fmtTime, listing } from "@/sim/text";
import { describe } from "@/sim/wardrobe";
import { PARTS } from "@/sim/workout";
import { NODES } from "@/sim/route";

/** One line per moment, from what you actually did (or "not visited"). */
export function recap(d: DayState): { time: string; text: string; real: boolean }[] {
  const m = morningOf(d);
  const w = workoutOf(d);
  const outfit = d.g03?.final ?? (d.g03?.chosen ? d.g03[d.g03.chosen] : undefined) ?? d.g03?.outfit;
  const g09 = d.g09;
  return [
    { time: "6:00 AM", real: !!d.g01?.first, text: d.g01?.first ? `Your phone planned your morning. ${d.g01.verified ? "You caught a wrong forecast and" : "You"} ${d.g01.approved ? `approved it: up at ${fmtTime(m.wake)}, work at ${fmtTime(m.workStart)}.` : "checked it."}` : "Wake Up — not visited." },
    { time: "6:30 AM", real: !!d.g02?.plan, text: d.g02?.plan ? `${d.g02.mode === "own" ? "You led, AI organised" : "AI planned"} a ${w.minutes}-minute ${PARTS[w.part].toLowerCase()} workout${d.g02.edited ? " and you improved it" : ""}.` : "Work Out — not visited." },
    { time: "7:30 AM", real: !!outfit, text: outfit ? `You wore a ${describe(outfit.top)}${outfit.outer ? ` and ${describe(outfit.outer)}` : ""}${d.g03?.chosen ? `, from the ${d.g03.chosen} model` : ""}.` : "Get Ready — not visited." },
    { time: "8:00 AM", real: !!d.g04?.recipe, text: d.g04?.recipe ? `An agent made ${breakfastOf(d).name.toLowerCase()}${d.g04.substitution ? " and worked around a missing ingredient" : ""}.` : "Eat Breakfast — not visited." },
    { time: "9:00 AM", real: !!d.g05?.built, text: d.g05?.built ? `You built a task app with ${d.g05.tasks?.length ?? 0} tasks${d.g05.saved ? " and saved project instructions" : ""}.` : "Start Work — not visited." },
    { time: "2:00 PM", real: !!d.g06?.reported, text: d.g06?.reported ? `You found a bug, approved a plan${d.g06.fixed ? ", fixed it with permissions" : ""}${d.g06.check ? " and added an automatic check" : ""}.` : "Fix a Problem — not visited." },
    { time: "5:30 PM", real: !!d.g07?.asked, text: d.g07?.asked ? `Connected services rerouted you${d.g07.rerouted ? ` via ${listing(d.g07.rerouted.slice(1, -1).map((n) => NODES[n].label))}` : ""}${d.g07.done ? " and you picked up groceries" : ""}.` : "Travel Back Home — not visited." },
    { time: "7:00 PM", real: !!d.g08?.recipe, text: d.g08?.recipe ? `You cooked ${(d.g08.second ?? d.g08.adjusted ?? d.g08.recipe).name.toLowerCase()}${d.g08.saved ? " with your own cooking skill" : ""}.` : "Cook Dinner — not visited." },
    { time: "8:30 PM", real: !!g09?.r1, text: g09?.r1 ? `Maze: ${g09.r1.seconds}s alone${g09.r2 ? `, ${g09.r2.seconds}s with hints` : ""}${g09.r3 ? `, ${g09.r3.seconds}s ${g09.method === "plan" ? "planning first" : g09.method === "hints" ? "with hints again" : "alone again"}` : ""}.` : "Play a Game — not visited." },
  ];
}

