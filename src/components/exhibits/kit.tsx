"use client";

/** Small building blocks shared by the forty exhibits. Copy comes from the exhibits, not from here. */
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";

export interface ExhibitProps {
  /** Call once the visitor has really done the activity. Safe to call again. */
  onDone: () => void;
}

export const pill =
  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-1.5 text-left text-[0.95rem] transition-colors disabled:cursor-not-allowed disabled:opacity-45";
export const idle = "border-line text-ivory hover:border-ivory-mute hover:bg-ivory/[0.04]";
export const chosen = "border-accent bg-accent-soft text-ivory";

/** The one primary action of a step. */
export function Go({ children, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-medium text-ink-950 transition hover:brightness-110 active:scale-[0.98] disabled:bg-ink-700 disabled:text-ivory-mute disabled:hover:brightness-100",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A quiet secondary action. */
export function Quiet({ children, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cn("inline-flex min-h-11 items-center gap-2 px-2 text-sm text-ivory-dim underline-offset-4 hover:text-ivory hover:underline disabled:opacity-40", className)} {...rest}>
      {children}
    </button>
  );
}

export function Chip({ on, children, className, ...rest }: { on: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-pressed={on} className={cn(pill, on ? chosen : idle, className)} {...rest}>
      {on && <Icon name="check" size={14} className="text-accent" />}
      {children}
    </button>
  );
}

/** Single choice among a few options, as a radio group of pills. */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T | null; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cn(pill, value === v ? chosen : idle)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-ivory-mute">{label}</p>
      {children}
    </div>
  );
}

/**
 * The conversational input bar. Suggestions fill the box (they never send on their own),
 * so the visitor always does the asking.
 */
export function Ask({
  label,
  placeholder,
  suggestions = [],
  onAsk,
  send = "Send",
  disabled,
}: {
  label: string;
  placeholder: string;
  suggestions?: string[];
  onAsk: (text: string) => void;
  send?: string;
  disabled?: boolean;
}) {
  const [text, setText] = useState("");
  const id = useId();
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    onAsk(text.trim());
    setText("");
  }
  return (
    <form onSubmit={submit} className="max-w-2xl" data-ask>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-full border border-line bg-ink-900/60 p-1.5 pl-5 focus-within:border-accent">
        <input
          id={id}
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="min-h-10 w-full bg-transparent text-base text-ivory placeholder:text-ivory-mute focus:outline-none"
        />
        <button type="submit" disabled={disabled || !text.trim()} aria-label={send} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-ink-950 disabled:bg-ink-700 disabled:text-ivory-mute">
          <Icon name="arrow-right" size={18} />
        </button>
      </div>
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} type="button" disabled={disabled} onClick={() => setText(s)} className="rounded-full px-3 py-1.5 text-sm text-ivory-mute hover:bg-ivory/[0.05] hover:text-ivory">
              “{s}”
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

/** What the simulated assistant says. */
export function Says({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("flex max-w-2xl animate-rise gap-3", className)} data-says>
      <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
      <div className="text-lg text-ivory">
        <span className="sr-only">Assistant (simulated): </span>
        {children}
      </div>
    </div>
  );
}

/** You, in the conversation. */
export function You({ children }: { children: ReactNode }) {
  return <p className="ml-auto max-w-xl rounded-2xl bg-ivory/[0.06] px-4 py-2 text-ivory-dim">{children}</p>;
}

/** Reveal items one by one (instantly with reduced motion). Returns how many are visible. */
export function useReveal(total: number, running: boolean, ms = 650): number {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const [was, setWas] = useState(running);
  if (was !== running) {
    // Start again from nothing whenever the reveal is switched on or off.
    setWas(running);
    setN(0);
  }
  useEffect(() => {
    if (!running || reduce || n >= total) return;
    const t = setTimeout(() => setN((x) => x + 1), ms);
    return () => clearTimeout(t);
  }, [running, n, total, ms, reduce]);
  if (!running) return 0;
  return reduce ? total : n;
}

/** A log of what the assistant/agent did, revealed step by step. */
export function Steps({ items, shown }: { items: string[]; shown: number }) {
  return (
    <ol className="space-y-2 font-mono text-sm text-ivory-dim" aria-live="polite" data-steps>
      {items.slice(0, shown).map((s, i) => (
        <li key={i} className="flex animate-rise gap-3">
          <Icon name="check" size={14} className="mt-0.5 shrink-0 text-accent" />
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Stepper({ label, value, min, max, step = 1, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={label}>
      <button type="button" aria-label={`Less ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} className="flex h-9 w-9 items-center justify-center rounded-full text-ivory-dim hover:bg-ivory/[0.06] disabled:opacity-25">
        <Icon name="minus" size={14} />
      </button>
      <span className="min-w-12 text-center font-mono text-sm text-ivory" aria-live="polite">
        {format ? format(value) : value}
      </span>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} className="flex h-9 w-9 items-center justify-center rounded-full text-ivory-dim hover:bg-ivory/[0.06] disabled:opacity-25">
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}

/** A line that marks itself as just changed. */
export function changedClass(changed: boolean) {
  return changed ? "text-accent" : "";
}

/** A one-line note under an activity, e.g. where earlier data came from. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="max-w-2xl text-sm text-ivory-mute">{children}</p>;
}
