"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { cookPrefsOf, kitchenAfterBreakfast, weatherOf } from "@/lib/day/state";
import { buildDinner } from "@/sim/cook";
import { addTo, amount, DISHES, findDish, INGREDIENTS, missing, type IngredientId, type Inventory } from "@/sim/kitchen";
import { EDGES, edgeById, edgeMinutes, incidentOn, isRouteQuestion, NODES, pathEdges, RAIN_DELAY, rankRoutes, ROUTES, shortestPath, TRAFFIC_DELAY, viaStop, type Conditions, type NodeId } from "@/sim/route";
import { Ask, Chip, Go, Note, Says, Steps, useReveal, You, type ExhibitProps } from "./kit";
import { Fridge } from "./g04";

/** The little city. Your route is drawn in the accent colour; closed roads are crossed out. */
export function RouteMap({ route, conditions, closed = [], showData = false }: { route?: NodeId[]; conditions: Conditions; closed?: string[]; showData?: boolean }) {
  const on = new Set(route ? pathEdges(route) : []);
  return (
    <svg viewBox="0 0 530 380" className="w-full max-w-2xl" role="img" aria-label={`Map${route ? `: route ${route.map((n) => NODES[n].label).join(" → ")}` : ""}`} data-route={route?.join(">")}>
      {EDGES.map((e) => {
        const a = NODES[e.a];
        const b = NODES[e.b];
        const isClosed = closed.includes(e.id);
        const slow = showData && ((conditions.traffic && TRAFFIC_DELAY[e.id]) || (conditions.rain && RAIN_DELAY[e.id]));
        const mins = edgeMinutes(e, conditions);
        return (
          <g key={e.id} data-edge={e.id} data-closed={isClosed || undefined}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={on.has(e.id) ? 7 : 4} strokeLinecap="round" className={cn(on.has(e.id) ? "text-accent" : slow ? "text-ivory-dim" : "text-line")} stroke="currentColor" strokeDasharray={slow && !on.has(e.id) ? "2 8" : undefined} opacity={isClosed ? 0.35 : 1} />
            {isClosed && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 6} textAnchor="middle" fontSize="22" className="fill-accent">
                ✕
              </text>
            )}
            {showData && !isClosed && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8} textAnchor="middle" fontSize="12" className="fill-ivory-mute font-mono">
                {Number.isFinite(mins) ? `${mins}′` : ""}
              </text>
            )}
          </g>
        );
      })}
      {(Object.keys(NODES) as NodeId[]).map((n) => (
        <g key={n}>
          <circle cx={NODES[n].x} cy={NODES[n].y} r={n === "work" || n === "home" ? 9 : 6} className={route?.includes(n) ? "fill-accent" : "fill-ivory-mute"} />
          <text x={NODES[n].x} y={NODES[n].y + 26} textAnchor="middle" fontSize="13" className="fill-ivory-dim">
            {NODES[n].label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function conditionsOf(d: ReturnType<typeof useDay>): Conditions {
  const c = d.g07?.connected ?? {};
  return { traffic: !!c.maps, rain: !!c.weather && weatherOf(d).rain, closed: d.g07?.closed ?? [] };
}

/* 1 — Time to go home */
export function E1({ onDone }: ExhibitProps) {
  const g = useDay().g07;
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const usual = rankRoutes({ traffic: false, rain: false, closed: [] })[0]!;
  const asked = !!g?.asked;
  return (
    <div className="space-y-8">
      <Ask
        label="Ask the assistant"
        placeholder="Ask about getting home…"
        suggestions={["What's the fastest way home?"]}
        onAsk={(text) => {
          if (!isRouteQuestion(text)) {
            setSaid({ you: text, ai: "I can help with getting home from work. Try “What's the fastest way home?”" });
            return;
          }
          setSaid({ you: text, ai: `Usually the ${ROUTES[usual.id].name} is quickest — about ${usual.minutes} minutes on a normal day. But I can't see today's traffic or weather, so I don't know if that's true right now.` });
          day.set("g07", { asked: true });
          onDone();
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      <RouteMap route={asked ? ROUTES[usual.id].nodes : undefined} conditions={{ traffic: false, rain: false, closed: [] }} />
    </div>
  );
}

/* 2 — Connect your world */
const SERVICES = [
  { id: "maps", label: "Maps", gives: "Live traffic" },
  { id: "weather", label: "Weather", gives: "Rain and temperature" },
  { id: "groceries", label: "Groceries", gives: "Shops, opening hours and stock" },
] as const;

export function E2({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g07;
  const conn = g?.connected ?? {};
  const c = conditionsOf(d);
  const best = rankRoutes({ ...c, closed: [] })[0]!;
  const all = SERVICES.every((s) => conn[s.id]);
  useEffect(() => {
    if (all) onDone();
  }, [all, onDone]);
  const weather = weatherOf(d);
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {SERVICES.map((s) => (
          <Chip key={s.id} on={!!conn[s.id]} onClick={() => day.set("g07", { connected: { ...conn, [s.id]: !conn[s.id] }, route: undefined, closed: undefined, rerouted: undefined })} data-service={s.id}>
            {s.label}
          </Chip>
        ))}
      </div>
      <ul className="space-y-1 font-mono text-sm text-ivory-dim" data-feeds>
        {conn.maps && <li>maps → Highway jammed: +{TRAFFIC_DELAY["work-bridge"]! + TRAFFIC_DELAY["bridge-home"]!} min</li>}
        {conn.weather && <li>weather → {weather.summary}{weather.rain ? `; River Road slower in rain` : ""}</li>}
        {conn.groceries && <li>groceries → FreshMart at the Market, open until 9 PM</li>}
        {!conn.maps && !conn.weather && !conn.groceries && <li className="text-ivory-mute">Nothing connected yet.</li>}
      </ul>
      <RouteMap route={ROUTES[best.id].nodes} conditions={c} showData />
      <Says>
        {conn.maps || conn.weather ? `With what I can see now: ${ROUTES[best.id].name}, ${best.minutes} minutes.` : `Without live data I'd guess the ${ROUTES[best.id].name}, ${best.minutes} minutes.`}
      </Says>
    </div>
  );
}

/* 3 — Change of plans */
export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g07;
  const c: Conditions = { traffic: true, rain: weatherOf(d).rain, closed: [] };
  const planned = shortestPath("work", "home", c)!;
  const closedId = incidentOn(planned.nodes);
  const [stage, setStage] = useState<"ready" | "driving" | "incident" | "rerouting">(g?.rerouted ? "rerouting" : "ready");
  useEffect(() => {
    if (stage !== "driving") return;
    const t = setTimeout(() => setStage("incident"), 1200);
    return () => clearTimeout(t);
  }, [stage]);
  const after = shortestPath("work", "home", { ...c, closed: [closedId] });
  const log = after ? [`Asked maps for live traffic on ${edgeById(closedId).road}.`, `Reply: road closed between ${NODES[edgeById(closedId).a].label} and ${NODES[edgeById(closedId).b].label}.`, `Found a new way: ${after.nodes.map((n) => NODES[n].label).join(" → ")}.`] : [];
  const shown = useReveal(log.length, stage === "rerouting");
  useEffect(() => {
    if (stage === "rerouting" && shown === log.length && after && !g?.rerouted) {
      day.set("g07", { route: planned.nodes, closed: [closedId], rerouted: after.nodes, minutes: after.minutes, connected: { maps: true, weather: true, groceries: true, ...g?.connected } });
      onDone();
    }
  }, [stage, shown, log.length, after, g?.rerouted, g?.connected, planned.nodes, closedId, onDone]);
  const closed = stage === "ready" || stage === "driving" ? [] : [closedId];
  const route = stage === "rerouting" && shown === log.length && after ? after.nodes : planned.nodes;
  return (
    <div className="space-y-8">
      <RouteMap route={route} conditions={{ ...c, closed }} closed={closed} showData />
      {stage === "ready" && (
        <>
          <Says>Best route now: {planned.nodes.map((n) => NODES[n].label).join(" → ")}, {planned.minutes} minutes.</Says>
          <Go onClick={() => setStage("driving")}>Start driving</Go>
        </>
      )}
      {stage === "driving" && <p className="text-ivory-dim">On your way…</p>}
      {stage === "incident" && (
        <>
          <Says>Heads up: an accident has closed {edgeById(closedId).road} ahead.</Says>
          <Go onClick={() => setStage("rerouting")}>Find another way</Go>
        </>
      )}
      {stage === "rerouting" && <Steps items={log} shown={shown} />}
      {stage === "rerouting" && shown === log.length && after && (
        <p className="text-lg text-ivory" data-eta={after.minutes}>
          New journey: {after.minutes} minutes <span className="text-ivory-mute">(was {planned.minutes})</span>
        </p>
      )}
    </div>
  );
}

/* 4 — Pick up groceries */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g07;
  const inv = kitchenAfterBreakfast(d);
  const prefs = cookPrefsOf(d);
  const c: Conditions = { traffic: true, rain: weatherOf(d).rain, closed: g?.closed ?? [] };
  const [dish, setDish] = useState<string | null>(g?.dinner ?? null);
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const recipe = dish ? buildDinner(DISHES.find((x) => x.id === dish)!, prefs, 2) : null;
  const need: Inventory = recipe ? missing(recipe.ingredients, inv) : {};
  const shop: Inventory = Object.fromEntries((Object.keys(need) as IngredientId[]).map((k) => [k, Math.max(need[k]!, INGREDIENTS[k].pack)]));
  const trip = viaStop("market", c);
  const done = !!g?.done;
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm text-ivory-mute">At home{d.g04?.done ? " after breakfast" : ""}:</p>
        <Fridge inv={done ? (g?.inventory ?? inv) : inv} highlight={done ? (Object.keys(g?.bought ?? {}) as IngredientId[]) : []} />
      </div>
      {!done && (
        <Ask
          label="What would you like for dinner?"
          placeholder="What would you like for dinner?"
          suggestions={["Pasta tonight", "Something like a curry", "Tacos"]}
          onAsk={(text) => {
            const f = findDish(text);
            if (!f) {
              setSaid({ you: text, ai: `I can plan ${DISHES.slice(0, 6).map((x) => x.name.toLowerCase()).join(", ")} — which sounds good?` });
              return;
            }
            setDish(f.id);
            const r = buildDinner(f, prefs, 2);
            const n = Object.keys(missing(r.ingredients, inv)).length;
            setSaid({ you: text, ai: n ? `${r.name} for two. You're missing ${n} thing${n === 1 ? "" : "s"} — I'll add a stop at the Market.` : `${r.name} for two — you already have everything.` });
          }}
        />
      )}
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {recipe && !done && (
        <div className="space-y-6">
          {Object.keys(shop).length > 0 ? (
            <>
              <ul className="space-y-1 text-ivory" data-shopping>
                {(Object.keys(shop) as IngredientId[]).map((k) => (
                  <li key={k}>{amount(k, shop[k]!)}</li>
                ))}
              </ul>
              {trip && <RouteMap route={trip.nodes} conditions={c} closed={c.closed} />}
              {trip && <Note>Via the Market: {trip.minutes} minutes home.</Note>}
            </>
          ) : (
            <Note>Nothing to buy — straight home.</Note>
          )}
          <Go
            onClick={() => {
              const after = addTo(inv, shop);
              day.set("g07", { dinner: dish!, bought: shop, inventory: after, done: true });
              onDone();
            }}
          >
            {Object.keys(shop).length ? "Collect the groceries" : "Head home"}
          </Go>
        </div>
      )}
      {done && <Says>Home with {Object.keys(g?.bought ?? {}).length ? (Object.keys(g!.bought!) as IngredientId[]).map((k) => INGREDIENTS[k].name.toLowerCase()).join(", ") : "everything you need"} for {DISHES.find((x) => x.id === g?.dinner)?.name.toLowerCase() ?? "dinner"}. The kitchen is updated.</Says>}
    </div>
  );
}
