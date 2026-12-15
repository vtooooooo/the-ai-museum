"use client";

import { useState, type ReactNode } from "react";
import type { Activity as ActivityData, ChoiceOption, Verdict } from "@/content/types";
import { UI } from "@/content/ui";
import { cn } from "@/lib/cn";
import {
  checkMatch,
  checkOrder,
  checkPickMany,
  checkSort,
  link,
  moveItem,
  spotState,
  verdictOutcome,
  type Outcome,
} from "@/sim/activities";
import { Icon } from "@/components/ui/Icon";

export interface ActivityProps {
  activity: ActivityData;
  /** Called once, when the visitor has finished. */
  onDone: (outcome: Outcome) => void;
}

const pill =
  "inline-flex min-h-12 items-center gap-3 rounded-full border px-5 py-2 text-left text-base transition-colors disabled:cursor-default";
const idle = "border-line text-ivory hover:border-ivory-mute hover:bg-ivory/[0.04]";
const chosen = "border-accent bg-accent-soft text-ivory";

function Mark({ v }: { v: Verdict | boolean }) {
  const good = v === true || v === "best";
  const ok = v === "ok";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
        good ? "bg-ok/90 text-ink-950" : ok ? "bg-warn/80 text-ink-950" : "bg-ivory/10 text-ivory-mute",
      )}
    >
      <Icon name={good || ok ? "check" : "cross"} size={14} />
    </span>
  );
}

const srVerdict = (v: Verdict | boolean) =>
  v === true || v === "best" ? " — right" : v === "ok" ? " — also possible" : " — not right";

function CheckButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-medium text-ink-950 transition-[filter,opacity] hover:brightness-110 disabled:opacity-30"
    >
      {UI.check}
    </button>
  );
}

/** Renders "___" in a sentence as a blank that fills with the chosen word. */
function Sentence({ text, fill }: { text: string; fill?: string }) {
  const [a, b] = text.split("___");
  if (b === undefined) return <p className="max-w-3xl font-display text-2xl leading-snug text-ivory sm:text-3xl">{text}</p>;
  return (
    <p className="max-w-3xl font-display text-3xl leading-snug text-ivory sm:text-4xl">
      {a}
      <span className={cn("inline-block min-w-24 border-b-2 px-1 text-center", fill ? "border-accent text-accent" : "border-ivory-mute")}>
        {fill ?? <span className="sr-only">blank</span>}
      </span>
      {b}
    </p>
  );
}

function Feedback({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-6 max-w-2xl animate-rise text-lg text-ivory-dim">
      {children}
    </p>
  );
}

/* ---------------- choose ---------------- */
function ChooseOptions({
  options,
  picked,
  onPick,
  layout = "list",
}: {
  options: ChoiceOption[];
  picked: string | null;
  onPick: (o: ChoiceOption) => void;
  layout?: "list" | "pair";
}) {
  const done = picked !== null;
  return (
    <ul className={cn("mt-8", layout === "pair" ? "grid gap-4 sm:grid-cols-2" : "flex flex-wrap gap-3")}>
      {options.map((o) => {
        const isPicked = picked === o.id;
        return (
          <li key={o.id} className={layout === "pair" ? "flex" : undefined}>
            <button
              type="button"
              disabled={done}
              aria-pressed={isPicked}
              onClick={() => onPick(o)}
              data-option={o.id}
              data-verdict={o.verdict}
              className={cn(
                layout === "pair"
                  ? "flex w-full items-start gap-3 rounded-[14px] border p-5 text-left text-base leading-relaxed transition-colors"
                  : pill,
                isPicked ? chosen : done ? "border-line/50 text-ivory-dim" : idle,
              )}
            >
              {done && <Mark v={o.verdict} />}
              <span>
                {o.label}
                {done && <span className="sr-only">{srVerdict(o.verdict)}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Choose({ a, onDone }: { a: Extract<ActivityData, { kind: "choose" }>; onDone: ActivityProps["onDone"] }) {
  const [picked, setPicked] = useState<ChoiceOption | null>(null);
  return (
    <div>
      {a.text && <Sentence text={a.text} fill={picked && a.text.includes("___") ? picked.label : undefined} />}
      <ChooseOptions
        options={a.options}
        picked={picked?.id ?? null}
        layout={a.layout}
        onPick={(o) => {
          setPicked(o);
          onDone(verdictOutcome(o.verdict));
        }}
      />
      {picked && <Feedback>{picked.feedback}</Feedback>}
    </div>
  );
}

/* ---------------- steps ---------------- */
function Steps({ a, onDone }: { a: Extract<ActivityData, { kind: "steps" }>; onDone: ActivityProps["onDone"] }) {
  const [picks, setPicks] = useState<ChoiceOption[]>([]);
  const current = a.rounds[picks.length];
  const last = picks[picks.length - 1];
  return (
    <div>
      {picks.length > 0 && (
        <ol className="space-y-3 text-ivory-dim">
          {picks.map((p, i) => (
            <li key={i} className="flex items-start gap-3">
              <Mark v={p.verdict} />
              <span>
                {a.rounds[i]!.text} <span className="text-ivory">{p.label}</span>
                <span className="sr-only">{srVerdict(p.verdict)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {last && <Feedback>{last.feedback}</Feedback>}
      {current && (
        <div key={picks.length} className={cn("animate-rise", picks.length > 0 && "mt-10")}>
          <p className="font-mono text-xs text-ivory-mute" aria-hidden="true">
            {picks.length + 1} / {a.rounds.length}
          </p>
          <Sentence text={current.text} />
          <ChooseOptions
            options={current.options}
            picked={null}
            onPick={(o) => {
              const next = [...picks, o];
              setPicks(next);
              if (next.length === a.rounds.length) {
                const best = next.filter((p) => p.verdict === "best").length;
                onDone(best === next.length ? "all" : next.some((p) => p.verdict !== "no") ? "some" : "none");
              }
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- scale ---------------- */
function Scale({ a, onDone }: { a: Extract<ActivityData, { kind: "scale" }>; onDone: ActivityProps["onDone"] }) {
  const [at, setAt] = useState<string | null>(null);
  const stop = a.stops.find((s) => s.id === at);
  return (
    <div>
      <div role="radiogroup" aria-label="Choose one" className="flex flex-wrap gap-3">
        {a.stops.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={at === s.id}
            data-option={s.id}
            data-verdict={s.verdict}
            onClick={() => {
              if (at === null) onDone(verdictOutcome(s.verdict));
              setAt(s.id);
            }}
            className={cn(pill, at === s.id ? chosen : idle)}
          >
            {s.label}
          </button>
        ))}
      </div>
      {stop && (
        <p key={stop.id} role="status" className="mt-8 flex max-w-2xl animate-rise items-start gap-3 text-lg text-ivory-dim">
          <Mark v={stop.verdict} />
          <span>
            {stop.outcome}
            <span className="sr-only">{srVerdict(stop.verdict)}</span>
          </span>
        </p>
      )}
    </div>
  );
}

/* ---------------- pickMany ---------------- */
function PickMany({ a, onDone }: { a: Extract<ActivityData, { kind: "pickMany" }>; onDone: ActivityProps["onDone"] }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<ReturnType<typeof checkPickMany> | null>(null);
  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {a.items.map((i) => {
          const on = sel.has(i.id);
          return (
            <li key={i.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={!!result}
                data-item={i.id}
                data-correct={i.correct}
                onClick={() => {
                  const next = new Set(sel);
                  if (on) next.delete(i.id);
                  else next.add(i.id);
                  setSel(next);
                }}
                className={cn(pill, on ? chosen : result ? "border-line/50 text-ivory-dim" : idle)}
              >
                {result ? (
                  <Mark v={i.correct} />
                ) : (
                  <span aria-hidden="true" className={cn("h-4 w-4 rounded-[4px] border", on ? "border-accent bg-accent" : "border-ivory-mute")} />
                )}
                {i.label}
                {result && <span className="sr-only">{i.correct ? " — belongs" : " — does not belong"}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!result && (
        <CheckButton
          disabled={sel.size === 0}
          onClick={() => {
            const r = checkPickMany(a, sel);
            setResult(r);
            onDone(r.outcome);
          }}
        />
      )}
      {result && (
        <Feedback>
          {UI.outcome[result.outcome]}{" "}
          {a.items
            .filter((i) => i.feedback && result.marks.some((m) => m.id === i.id && !m.right))
            .map((i) => i.feedback)
            .join(" ")}
        </Feedback>
      )}
    </div>
  );
}

/* ---------------- order ---------------- */
function Order({ a, onDone }: { a: Extract<ActivityData, { kind: "order" }>; onDone: ActivityProps["onDone"] }) {
  const [list, setList] = useState<string[]>(a.start);
  const [result, setResult] = useState<ReturnType<typeof checkOrder> | null>(null);
  const label = (id: string) => a.steps.find((s) => s.id === id)?.label ?? id;
  const shown = result ? a.steps.map((s) => s.id) : list;
  const iconBtn =
    "flex h-11 w-11 items-center justify-center rounded-full text-ivory-dim hover:bg-ivory/[0.06] hover:text-ivory disabled:opacity-20";
  return (
    <div>
      {result && <p className="mb-3 text-sm text-ivory-mute">{UI.rightOrder}</p>}
      <ol className="max-w-2xl divide-y divide-line/60 border-y border-line/60">
        {shown.map((id, i) => (
          <li key={id} className="flex min-h-14 items-center gap-4 py-2" data-step={id}>
            <span className="w-6 font-mono text-sm text-accent">{i + 1}</span>
            <span className="flex-1 text-lg text-ivory">{label(id)}</span>
            {result ? (
              <>
                <Mark v={list[i] === id} />
                <span className="sr-only">{list[i] === id ? "You had this one right" : "You had this one elsewhere"}</span>
              </>
            ) : (
              <span className="flex gap-1">
                <button type="button" aria-label={`${UI.moveUp}: ${label(id)}`} disabled={i === 0} onClick={() => setList(moveItem(list, i, i - 1))} className={iconBtn}>
                  <Icon name="arrow-up" size={18} />
                </button>
                <button type="button" aria-label={`${UI.moveDown}: ${label(id)}`} disabled={i === shown.length - 1} onClick={() => setList(moveItem(list, i, i + 1))} className={iconBtn}>
                  <Icon name="arrow-down" size={18} />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {!result && (
        <CheckButton
          onClick={() => {
            const r = checkOrder(a, list);
            setResult(r);
            onDone(r.outcome);
          }}
        />
      )}
      {result && <Feedback>{UI.outcome[result.outcome]}</Feedback>}
    </div>
  );
}

/* ---------------- sort ---------------- */
function Sort({ a, onDone }: { a: Extract<ActivityData, { kind: "sort" }>; onDone: ActivityProps["onDone"] }) {
  const [place, setPlace] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof checkSort> | null>(null);
  const state = checkSort(a, place);
  return (
    <div>
      <ul className="max-w-3xl divide-y divide-line/60 border-y border-line/60">
        {a.items.map((i) => {
          const mark = result?.marks.find((m) => m.id === i.id);
          return (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3" data-item={i.id}>
              <span className="flex items-center gap-3 text-lg text-ivory">
                {mark && <Mark v={mark.right} />}
                {i.label}
              </span>
              <span role="radiogroup" aria-label={i.label} className="flex flex-wrap gap-2">
                {a.groups.map((g) => {
                  const on = place[i.id] === g.id;
                  const correct = !!result && i.group === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={!!result}
                      data-group={g.id}
                      data-correct={i.group === g.id}
                      onClick={() => setPlace({ ...place, [i.id]: g.id })}
                      className={cn(
                        "min-h-11 rounded-full border px-4 text-sm transition-colors",
                        on ? chosen : correct ? "border-ok/70 text-ivory" : result ? "border-line/40 text-ivory-mute" : idle,
                      )}
                    >
                      {g.label}
                      {correct && !mark?.right && <span className="sr-only"> — the right group</span>}
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ul>
      {!result && (
        <CheckButton
          disabled={!state.complete}
          onClick={() => {
            setResult(state);
            onDone(state.outcome);
          }}
        />
      )}
      {result && <Feedback>{UI.outcome[result.outcome]}</Feedback>}
    </div>
  );
}

/* ---------------- match ---------------- */
function Match({ a, onDone }: { a: Extract<ActivityData, { kind: "match" }>; onDone: ActivityProps["onDone"] }) {
  const [links, setLinks] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof checkMatch> | null>(null);
  const state = checkMatch(a, links);
  const numberOf = (left: string) => a.pairs.findIndex((p) => p.id === left) + 1;
  const leftFor = (right: string) => Object.entries(links).find(([, r]) => r === right)?.[0];
  return (
    <div>
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2 sm:gap-8">
        <ul className="space-y-3">
          {a.pairs.map((p, i) => {
            const mark = result?.marks.find((m) => m.id === p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={active === p.id}
                  disabled={!!result}
                  data-left={p.id}
                  onClick={() => setActive(active === p.id ? null : p.id)}
                  className={cn("w-full", pill, active === p.id ? chosen : links[p.id] ? "border-line text-ivory" : idle)}
                >
                  <span className="font-mono text-xs text-accent">{i + 1}</span>
                  <span className="flex-1">
                    {p.left}
                    {mark && !mark.right && <span className="block text-sm text-ivory-mute">→ {p.right}</span>}
                  </span>
                  {mark && <Mark v={mark.right} />}
                  {mark && <span className="sr-only">{srVerdict(mark.right)}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="space-y-3">
          {a.right.map((rid) => {
            const pair = a.pairs.find((p) => p.id === rid)!;
            const by = leftFor(rid);
            return (
              <li key={rid}>
                <button
                  type="button"
                  disabled={!!result || active === null}
                  data-right={rid}
                  aria-label={`${pair.right}${by ? `, linked to ${numberOf(by)}` : ""}`}
                  onClick={() => {
                    if (!active) return;
                    setLinks(link(links, active, rid));
                    setActive(null);
                  }}
                  className={cn("w-full", pill, by ? "border-accent/60 text-ivory" : active ? idle : "border-line/70 text-ivory-dim")}
                >
                  <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs", by ? "bg-accent text-ink-950" : "border border-dashed border-line")}>
                    {by ? numberOf(by) : ""}
                  </span>
                  <span className="flex-1">{pair.right}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {!result && (
        <CheckButton
          disabled={!state.complete}
          onClick={() => {
            setResult(state);
            onDone(state.outcome);
          }}
        />
      )}
      {result && <Feedback>{UI.outcome[result.outcome]}</Feedback>}
    </div>
  );
}

/* ---------------- spot ---------------- */
function Spot({ a, onDone }: { a: Extract<ActivityData, { kind: "spot" }>; onDone: ActivityProps["onDone"] }) {
  const [tapped, setTapped] = useState<string[]>([]);
  const s = spotState(a, tapped);
  const mistake = a.parts.find((p) => p.mistake);
  const lastId = tapped[tapped.length - 1];
  const lastWrong = a.parts.find((p) => p.id === lastId && !p.mistake);
  return (
    <div>
      <p className="max-w-3xl font-display text-2xl leading-relaxed text-ivory sm:text-3xl">
        {a.parts.map((p) => {
          const hit = tapped.includes(p.id);
          const reveal = s.done && p.mistake;
          return (
            <span key={p.id}>
              <button
                type="button"
                disabled={s.done || hit}
                data-part={p.id}
                data-mistake={!!p.mistake}
                onClick={() => {
                  const next = [...tapped, p.id];
                  setTapped(next);
                  const st = spotState(a, next);
                  if (st.done) onDone(st.outcome);
                }}
                className={cn(
                  "rounded-[6px] px-0.5 text-left decoration-1 underline-offset-[6px] transition-colors",
                  reveal
                    ? "bg-accent-soft text-accent underline decoration-accent"
                    : hit
                      ? "text-ivory-mute line-through"
                      : "underline decoration-ivory-mute/40 hover:bg-ivory/[0.05] hover:decoration-ivory",
                )}
              >
                {p.text}
                {reveal && <span className="sr-only"> — this is the mistake</span>}
              </button>{" "}
            </span>
          );
        })}
      </p>
      {s.done ? <Feedback>{mistake?.feedback}</Feedback> : lastWrong?.feedback ? <Feedback>{lastWrong.feedback}</Feedback> : null}
    </div>
  );
}

export function Activity({ activity, onDone }: ActivityProps) {
  const [finished, setFinished] = useState(false);
  const done = (o: Outcome) => {
    if (finished) return;
    setFinished(true);
    onDone(o);
  };
  return (
    <div data-activity={activity.kind}>
      {activity.kind === "choose" && <Choose a={activity} onDone={done} />}
      {activity.kind === "steps" && <Steps a={activity} onDone={done} />}
      {activity.kind === "scale" && <Scale a={activity} onDone={done} />}
      {activity.kind === "pickMany" && <PickMany a={activity} onDone={done} />}
      {activity.kind === "order" && <Order a={activity} onDone={done} />}
      {activity.kind === "sort" && <Sort a={activity} onDone={done} />}
      {activity.kind === "match" && <Match a={activity} onDone={done} />}
      {activity.kind === "spot" && <Spot a={activity} onDone={done} />}
    </div>
  );
}
