"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { morningOf, wardrobeOf, weatherOf } from "@/lib/day/state";
import {
  catalogue,
  COLORS,
  describe,
  ITEMS,
  missingBasics,
  pickOutfit,
  reasons,
  sameOutfit,
  type ColorId,
  type DayContext,
  type ItemType,
  type Outfit,
  type Piece,
  type Slot,
  type Wardrobe,
} from "@/sim/wardrobe";
import { Chip, Go, Note, Says, Steps, useReveal, type ExhibitProps } from "./kit";

const hex = (c: ColorId) => COLORS[c].hex;

/** A simple mannequin that wears exactly the pieces given. */
export function Mannequin({ outfit, className }: { outfit: Outfit; className?: string }) {
  const { top, outer, bottom, shoes } = outfit;
  const long = top.type !== "tshirt";
  return (
    <svg viewBox="0 0 200 360" className={cn("h-80 w-auto", className)} role="img" aria-label={`Mannequin wearing a ${[top, outer, bottom, shoes].filter(Boolean).map((p) => describe(p!)).join(", ")}`} data-mannequin>
      <g className="text-ivory-mute" fill="currentColor" opacity="0.35">
        <circle cx="100" cy="38" r="22" />
        <rect x="92" y="58" width="16" height="12" />
        <rect x={long ? 44 : 40} y="96" width="14" height={long ? 0 : 74} rx="7" />
        <rect x={long ? 142 : 146} y="96" width="14" height={long ? 0 : 74} rx="7" />
      </g>
      {/* trousers / shorts */}
      <g fill={hex(bottom.color)} data-piece="bottom" data-type={bottom.type} data-color={bottom.color}>
        <path d={bottom.type === "shorts" ? "M64 168h72l4 66h-32l-8-40-8 40H60z" : "M64 168h72l6 152h-30l-12-120-12 120H58z"} />
        {bottom.type === "jeans" && <path d="M100 172v24M72 180h18M110 180h18" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" fill="none" />}
      </g>
      {bottom.type === "shorts" && (
        <g className="text-ivory-mute" fill="currentColor" opacity="0.35">
          <rect x="66" y="236" width="26" height="86" rx="10" />
          <rect x="108" y="236" width="26" height="86" rx="10" />
        </g>
      )}
      {/* top */}
      <g fill={hex(top.color)} data-piece="top" data-type={top.type} data-color={top.color}>
        <path d={long ? "M70 68h60l26 22-6 92-12-2 2-62-6 54H66l-6-54 2 62-12 2-6-92z" : "M70 68h60l26 22-12 22-14-8v72H70v-72l-14 8-12-22z"} />
        {top.type === "shirt" && <path d="M92 68l8 14 8-14M100 82v86" stroke="rgba(0,0,0,0.35)" strokeWidth="2" fill="none" />}
        {top.type === "hoodie" && <path d="M76 68c4-16 44-16 48 0l-8 10H84z" />}
        {top.type === "sweater" && <path d="M66 166h68" stroke="rgba(0,0,0,0.3)" strokeWidth="4" />}
      </g>
      {outer && (
        <g fill={hex(outer.color)} data-piece="outer" data-type={outer.type} data-color={outer.color}>
          <path d="M68 66h18l10 30-6 76H62l-6-54 2 62-12 2-6-94z" />
          <path d="M132 66h-18l-10 30 6 76h28l6-54-2 62 12 2 6-94z" />
        </g>
      )}
      {/* shoes */}
      <g fill={hex(shoes.color)} data-piece="shoes" data-color={shoes.color}>
        <path d="M56 322h34v14H48c0-8 4-14 8-14zM110 322h34c4 0 8 6 8 14h-42z" />
      </g>
    </svg>
  );
}

function contextOf(d: ReturnType<typeof useDay>): DayContext {
  const w = weatherOf(d);
  return { rain: w.rain, tempC: w.tempC, work: morningOf(d).blocks.some((b) => b.id === "commute") };
}

/* 1 — What's in your wardrobe? */
export function E1({ onDone }: ExhibitProps) {
  const g = useDay().g03;
  const [w, setW] = useState<Wardrobe>(g?.wardrobe ?? {});
  const [open, setOpen] = useState<ItemType | null>(null);
  const [done, setDone] = useState(!!g?.catalogued);
  const missing = missingBasics(w);
  const lines = catalogue(w);
  const shown = useReveal(lines.length, done, 300);
  const toggleColor = (t: ItemType, c: ColorId) =>
    setW((x) => {
      const cur = x[t] ?? [];
      const next = cur.includes(c) ? cur.filter((y) => y !== c) : [...cur, c];
      const out = { ...x, [t]: next };
      if (!next.length) delete out[t];
      return out;
    });
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ITEMS) as ItemType[]).map((t) => (
          <Chip key={t} on={(w[t]?.length ?? 0) > 0 || open === t} onClick={() => setOpen(open === t ? null : t)} aria-expanded={open === t}>
            {ITEMS[t].plural}
            {(w[t]?.length ?? 0) > 0 && <span className="font-mono text-xs text-ivory-mute">{w[t]!.length}</span>}
          </Chip>
        ))}
      </div>
      {open && (
        <div className="animate-rise space-y-3" data-colors={open}>
          <p className="text-sm text-ivory-mute">{ITEMS[open].plural} in…</p>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(COLORS) as ColorId[]).map((c) => {
              const on = w[open]?.includes(c) ?? false;
              return (
                <button key={c} type="button" aria-pressed={on} aria-label={`${COLORS[c].label} ${ITEMS[open].label.toLowerCase()}`} onClick={() => toggleColor(open, c)} className={cn("flex h-11 w-11 items-center justify-center rounded-full border-2", on ? "border-accent" : "border-transparent")}>
                  <span className="h-8 w-8 rounded-full border border-line" style={{ background: hex(c) }} />
                </button>
              );
            })}
          </div>
        </div>
      )}
      {/* the wardrobe rail */}
      <div className="flex min-h-24 max-w-3xl flex-wrap items-end gap-2 border-b-2 border-line/60 pb-2" aria-label="Your wardrobe" data-wardrobe>
        {(Object.keys(ITEMS) as ItemType[]).flatMap((t) =>
          (w[t] ?? []).map((c) => (
            <span key={`${t}-${c}`} title={`${COLORS[c].label} ${ITEMS[t].label.toLowerCase()}`} className="flex flex-col items-center gap-1" data-hanging={`${t}-${c}`}>
              <svg viewBox="0 0 40 48" className="h-14 w-12" aria-hidden="true">
                <path d="M20 2v6M10 10h20" stroke="currentColor" className="text-ivory-mute" fill="none" />
                {ITEMS[t].slot === "bottom" ? (
                  <path d={t === "shorts" ? "M10 12h20l2 18h-9l-3-10-3 10H8z" : "M10 12h20l3 34h-9l-4-24-4 24H7z"} fill={hex(c)} />
                ) : ITEMS[t].slot === "shoes" ? (
                  <path d="M6 34h14v8H4c0-4 1-8 2-8zM22 34h14c1 0 2 4 2 8H22z" fill={hex(c)} />
                ) : (
                  <path d="M12 10h16l8 8-5 6-3-2v22H12V22l-3 2-5-6z" fill={hex(c)} />
                )}
              </svg>
            </span>
          )),
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Go
          disabled={missing.length > 0}
          onClick={() => {
            day.set("g03", { wardrobe: w, catalogued: true, outfit: undefined, quick: undefined, thoughtful: undefined, final: undefined, finalised: false });
            setDone(true);
            onDone();
          }}
        >
          Catalogue my wardrobe
        </Go>
        {missing.length > 0 && <Note>Still needed: {missing.map((m) => ({ top: "a top", outer: "a jacket", bottom: "trousers, jeans or shorts", shoes: "shoes" })[m]).join(", ")}.</Note>}
      </div>
      {done && (
        <div className="space-y-4">
          <Steps items={lines} shown={shown} />
          {shown === lines.length && <Note>You picked these yourself. Real multimodal AI can also recognise clothes from a photo — here, nothing was scanned.</Note>}
        </div>
      )}
    </div>
  );
}

/* 2 — Dress for the day */
export function E2({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g03;
  const ctx = contextOf(d);
  const w = wardrobeOf(d);
  const outfit = g?.outfit;
  return (
    <div className="space-y-8">
      <ul className="space-y-1 text-ivory-dim" data-inputs>
        <li>Weather: {weatherOf(d).summary}</li>
        <li>Today: {ctx.work ? "work, then errands in the evening" : "a free day"}</li>
        <li>Wardrobe: {catalogue(w).length} kinds of clothes{g?.wardrobe ? "" : " (an example wardrobe)"}</li>
      </ul>
      <Go
        onClick={() => {
          const o = pickOutfit(w, ctx, "basic");
          if (o) day.set("g03", { outfit: o, quick: undefined, thoughtful: undefined, final: undefined, finalised: false });
          onDone();
        }}
      >
        Choose my outfit
      </Go>
      {outfit && (
        <div className="flex flex-wrap items-center gap-10">
          <Mannequin outfit={outfit} />
          <div className="max-w-sm space-y-3">
            <Says>{[outfit.top, outfit.outer, outfit.bottom, outfit.shoes].filter(Boolean).map((p) => describe(p!)).join(", ")}.</Says>
            <ul className="space-y-1 pl-5 text-sm text-ivory-dim">
              {reasons(outfit, ctx, "basic").map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3 — Something doesn't match */
const MODELS = {
  quick: { name: "Quick model", seconds: 0.6, cost: 1 },
  thoughtful: { name: "Thoughtful model", seconds: 3, cost: 5 },
} as const;

export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g03;
  const ctx = contextOf(d);
  const w = wardrobeOf(d);
  const reduce = useReducedMotion();
  const [asked, setAsked] = useState(!!g?.quick);
  const [ready, setReady] = useState<{ quick: boolean; thoughtful: boolean }>({ quick: !!g?.quick, thoughtful: !!g?.thoughtful });
  useEffect(() => {
    if (!asked) return;
    const ts = (Object.keys(MODELS) as (keyof typeof MODELS)[]).map((k) => setTimeout(() => setReady((r) => ({ ...r, [k]: true })), reduce ? 0 : MODELS[k].seconds * 1000));
    return () => ts.forEach(clearTimeout);
  }, [asked, reduce]);
  const quick = g?.quick;
  const thoughtful = g?.thoughtful;
  return (
    <div className="space-y-8">
      {g?.outfit && !asked && <Mannequin outfit={g.outfit} className="h-56" />}
      {!asked && (
        <Go
          onClick={() => {
            day.set("g03", { quick: pickOutfit(w, ctx, "quick") ?? undefined, thoughtful: pickOutfit(w, ctx, "thoughtful") ?? undefined });
            setAsked(true);
          }}
        >
          Ask for a better outfit
        </Go>
      )}
      {asked && (
        <div className="grid gap-10 sm:grid-cols-2">
          {(["quick", "thoughtful"] as const).map((k) => {
            const o = k === "quick" ? quick : thoughtful;
            const m = MODELS[k];
            return (
              <section key={k} aria-label={m.name} className="space-y-4" data-model={k}>
                <h2 className="font-display text-2xl text-ivory">{m.name}</h2>
                <p className="font-mono text-xs text-ivory-mute">
                  {m.seconds} s · cost {"●".repeat(m.cost)}
                  <span className="sr-only"> {m.cost} units</span>
                </p>
                {!ready[k] || !o ? (
                  <p className="text-ivory-mute" aria-live="polite">
                    Thinking…
                  </p>
                ) : (
                  <>
                    <Mannequin outfit={o} className="h-56" />
                    <ul className="space-y-1 text-sm text-ivory-dim">
                      {reasons(o, ctx, k).map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    <Go
                      className={cn(g?.chosen === k && "ring-2 ring-accent ring-offset-2 ring-offset-ink-950")}
                      onClick={() => {
                        day.set("g03", { chosen: k, final: undefined, finalised: false });
                        onDone();
                      }}
                    >
                      Use this one
                    </Go>
                  </>
                )}
              </section>
            );
          })}
        </div>
      )}
      {asked && ready.quick && ready.thoughtful && sameOutfit(quick, thoughtful) && <Note>Both models agree with your wardrobe today — the thoughtful one just took longer and cost more.</Note>}
    </div>
  );
}

/* 4 — Try it on */
const SLOTS: Slot[] = ["top", "outer", "bottom", "shoes"];
const SLOT_LABEL: Record<Slot, string> = { top: "Top", outer: "Jacket", bottom: "Bottoms", shoes: "Shoes" };

export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g03;
  const ctx = contextOf(d);
  const w = wardrobeOf(d);
  const start = g?.final ?? (g?.chosen ? g[g.chosen] : undefined) ?? g?.outfit ?? pickOutfit(w, ctx, "thoughtful")!;
  const [o, setO] = useState<Outfit>(start);
  const [tip, setTip] = useState<{ text: string; outfit: Outfit } | null>(null);
  const options = (slot: Slot): Piece[] => (Object.keys(ITEMS) as ItemType[]).filter((t) => ITEMS[t].slot === slot).flatMap((t) => (w[t] ?? []).map((color) => ({ type: t, color })));
  const keyOf = (p?: Piece) => (p ? `${p.type}:${p.color}` : "");
  function change(slot: Slot, value: string) {
    const piece = value ? ({ type: value.split(":")[0] as ItemType, color: value.split(":")[1] as ColorId } satisfies Piece) : undefined;
    const next: Outfit = { ...o };
    if (slot === "outer") {
      if (piece) next.outer = piece;
      else delete next.outer;
    } else if (piece) next[slot] = piece;
    setO(next);
    const fixed: Partial<Outfit> = { [slot]: piece } as Partial<Outfit>;
    if (slot === "outer" && !piece) (fixed as { outer?: Piece }).outer = undefined;
    const best = pickOutfit(w, ctx, "thoughtful", fixed);
    if (best && !sameOutfit(best, next)) {
      const diffs = SLOTS.filter((s) => s !== slot && keyOf(best[s]) !== keyOf(next[s]));
      if (diffs.length) setTip({ text: `With that ${SLOT_LABEL[slot].toLowerCase()}, try ${diffs.map((s) => (best[s] ? describe(best[s]!) : "no jacket")).join(" and ")}.`, outfit: best });
      else setTip(null);
    } else setTip(null);
  }
  const select = "min-h-11 w-full rounded-full border border-line bg-ink-900 px-4 text-ivory focus:border-accent";
  return (
    <div className="flex flex-wrap items-start gap-12">
      <Mannequin outfit={o} />
      <div className="min-w-64 flex-1 space-y-5">
        {SLOTS.map((slot) => (
          <label key={slot} className="block max-w-sm space-y-2">
            <span className="text-sm text-ivory-mute">{SLOT_LABEL[slot]}</span>
            <select className={select} value={keyOf(o[slot])} onChange={(e) => change(slot, e.target.value)} data-slot={slot}>
              {slot === "outer" && <option value="">No jacket</option>}
              {options(slot).map((p) => (
                <option key={keyOf(p)} value={keyOf(p)}>
                  {describe(p)}
                </option>
              ))}
            </select>
          </label>
        ))}
        {tip && (
          <div className="space-y-3">
            <Says>{tip.text}</Says>
            <button
              type="button"
              className="min-h-11 rounded-full border border-accent/60 px-4 text-sm text-ivory hover:bg-accent-soft"
              onClick={() => {
                setO(tip.outfit);
                setTip(null);
              }}
            >
              Apply suggestion
            </button>
          </div>
        )}
        <Go
          onClick={() => {
            day.set("g03", { final: o, finalised: true });
            onDone();
          }}
        >
          Wear this today
        </Go>
        {g?.finalised && <Note>Saved as today&apos;s outfit.</Note>}
      </div>
    </div>
  );
}
