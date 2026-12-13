"use client";

import { useState, type DragEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import type { Tone } from "./Feedback";

export interface SortItem {
  id: string;
  label: ReactNode;
  /** Plain-text name used in accessible labels. */
  name: string;
  detail?: ReactNode;
}

export interface SortBin {
  id: string;
  label: ReactNode;
  name: string;
  hint?: ReactNode;
}

/**
 * Assign items to bins. Works three ways:
 *  - click/tap an item, then click a bin ("select, then place") — keyboard and touch friendly
 *  - drag an item onto a bin (mouse enhancement)
 *  - each placed item has a "return" control
 */
export function SortBoard({
  items,
  bins,
  assignment,
  onAssign,
  verdicts,
  layout = "columns",
  instructions = "Select an item, then choose where it belongs. You can also drag items.",
  className,
}: {
  items: ReadonlyArray<SortItem>;
  bins: ReadonlyArray<SortBin>;
  assignment: Readonly<Record<string, string | undefined>>;
  onAssign: (itemId: string, binId: string | null) => void;
  /** Optional per-item verdict to show after checking. */
  verdicts?: Readonly<Record<string, Tone | undefined>>;
  layout?: "columns" | "rows";
  instructions?: string;
  className?: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [overBin, setOverBin] = useState<string | null>(null);
  const unplaced = items.filter((i) => !assignment[i.id]);
  const selectedItem = items.find((i) => i.id === selected);

  function place(binId: string, itemId = selected) {
    if (!itemId) return;
    onAssign(itemId, binId);
    setSelected(null);
  }

  function onDrop(e: DragEvent, binId: string) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) place(binId, id);
    setOverBin(null);
  }

  const itemButton = (item: SortItem, placed: boolean) => {
    const v = verdicts?.[item.id];
    return (
      <button
        key={item.id}
        type="button"
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", item.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={() => setSelected((s) => (s === item.id ? null : item.id))}
        aria-pressed={selected === item.id}
        aria-label={`${item.name}${placed ? ", placed. Select to move" : ""}${v === "ok" ? ", correct" : v === "bad" ? ", incorrect" : ""}`}
        data-sort-item={item.id}
        className={cn(
          "group flex min-h-11 w-full items-start gap-2 rounded-[10px] border px-3 py-2 text-left text-sm transition-colors cursor-grab active:cursor-grabbing",
          selected === item.id
            ? "border-accent bg-accent-soft text-ivory ring-1 ring-accent"
            : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute hover:text-ivory",
          v === "ok" && "border-ok/60",
          v === "bad" && "border-bad/60",
        )}
      >
        {v === "ok" && <Icon name="check" className="mt-0.5 shrink-0 text-ok" />}
        {v === "bad" && <Icon name="cross" className="mt-0.5 shrink-0 text-bad" />}
        <span className="flex-1">
          <span className="block font-medium text-ivory">{item.label}</span>
          {item.detail && <span className="mt-0.5 block text-xs text-ivory-mute">{item.detail}</span>}
        </span>
      </button>
    );
  };

  return (
    <div className={cn("space-y-4", className)}>
      <p className="text-xs text-ivory-mute">{instructions}</p>
      <div aria-live="polite" className="sr-only">
        {selectedItem ? `${selectedItem.name} selected. Choose a destination.` : ""}
      </div>
      {unplaced.length > 0 && (
        <div className="rounded-[10px] border border-dashed border-line p-3">
          <p className="eyebrow mb-2">To place ({unplaced.length})</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{unplaced.map((i) => itemButton(i, false))}</div>
        </div>
      )}
      <div
        className={cn(
          "grid gap-3",
          layout === "columns" && (bins.length <= 2 ? "md:grid-cols-2" : bins.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-4"),
          layout === "rows" && "grid-cols-1",
        )}
      >
        {bins.map((bin) => {
          const inBin = items.filter((i) => assignment[i.id] === bin.id);
          return (
            <section
              key={bin.id}
              aria-label={bin.name}
              onDragOver={(e) => {
                e.preventDefault();
                setOverBin(bin.id);
              }}
              onDragLeave={() => setOverBin((b) => (b === bin.id ? null : b))}
              onDrop={(e) => onDrop(e, bin.id)}
              className={cn(
                "flex min-h-32 flex-col rounded-[10px] border bg-ink-900/70 p-3 transition-colors",
                overBin === bin.id ? "border-accent bg-accent-soft" : "hairline",
              )}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-lg leading-tight text-ivory">{bin.label}</h4>
                  {bin.hint && <p className="text-xs text-ivory-mute">{bin.hint}</p>}
                </div>
                <span className="font-mono text-xs text-ivory-mute">{inBin.length}</span>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {inBin.map((i) => (
                  <div key={i.id} className="flex items-stretch gap-1">
                    <div className="flex-1">{itemButton(i, true)}</div>
                    <button
                      type="button"
                      onClick={() => onAssign(i.id, null)}
                      aria-label={`Return ${i.name} to the unplaced pile`}
                      className="flex w-9 shrink-0 items-center justify-center rounded-[10px] border border-line text-ivory-mute hover:text-ivory"
                    >
                      <Icon name="cross" size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => place(bin.id)}
                disabled={!selected}
                aria-label={selectedItem ? `Place ${selectedItem.name} in ${bin.name}` : `Select an item to place in ${bin.name}`}
                className={cn(
                  "mt-3 min-h-11 rounded-[10px] border border-dashed px-3 text-sm transition-colors",
                  selected
                    ? "border-accent text-accent hover:bg-accent-soft"
                    : "border-line text-ivory-mute opacity-60",
                )}
              >
                {selected ? "Place here" : "Select an item first"}
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
