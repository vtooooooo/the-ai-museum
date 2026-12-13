"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Choice<V extends string> {
  value: V;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * Accessible single-choice group (radiogroup with roving tabindex + arrow keys).
 */
export function ChoiceChips<V extends string>({
  legend,
  options,
  value,
  onChange,
  className,
  layout = "wrap",
  hideLegend = false,
}: {
  legend: ReactNode;
  options: ReadonlyArray<Choice<V>>;
  value: V | null;
  onChange: (v: V) => void;
  className?: string;
  layout?: "wrap" | "stack" | "grid";
  hideLegend?: boolean;
}) {
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = options.filter((o) => !o.disabled);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value && !o.disabled),
  );

  function onKey(e: KeyboardEvent, index: number) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key) || enabled.length === 0) return;
    e.preventDefault();
    const order = options.map((o, i) => ({ o, i })).filter((x) => !x.o.disabled);
    const pos = order.findIndex((x) => x.i === index);
    let nextPos = pos;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextPos = (pos + 1) % order.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextPos = (pos - 1 + order.length) % order.length;
    if (e.key === "Home") nextPos = 0;
    if (e.key === "End") nextPos = order.length - 1;
    const target = order[nextPos];
    if (!target) return;
    onChange(target.o.value);
    refs.current[target.i]?.focus();
  }

  return (
    <div className={className}>
      <div id={id} className={cn("eyebrow mb-2", hideLegend && "sr-only")}>
        {legend}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className={cn(
          layout === "wrap" && "flex flex-wrap gap-2",
          layout === "stack" && "flex flex-col gap-2",
          layout === "grid" && "grid gap-2 sm:grid-cols-2",
        )}
      >
        {options.map((o, i) => {
          const checked = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={o.disabled}
              tabIndex={i === activeIndex ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "min-h-11 border px-4 py-2 text-left text-sm transition-colors disabled:opacity-40",
                o.description ? "rounded-[14px]" : "rounded-full",
                checked
                  ? "border-accent bg-accent-soft text-ivory"
                  : "border-line/70 text-ivory-dim hover:border-ivory-mute hover:text-ivory",
              )}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-3 w-3 shrink-0 rounded-full border",
                    checked ? "border-accent bg-accent" : "border-ivory-mute",
                  )}
                />
                <span className="font-medium">{o.label}</span>
              </span>
              {o.description && <span className="mt-1 block pl-5 text-xs text-ivory-mute">{o.description}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
