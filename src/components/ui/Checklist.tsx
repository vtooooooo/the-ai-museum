import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * The exhibit's completion steps as a quiet, ticking line — not a panel.
 * Visible before interaction so the goal is always clear; announced to assistive tech as a list.
 */
export function Checklist({ items, className, title = "To complete this exhibit" }: { items: Array<{ label: string; done: boolean }>; className?: string; title?: string }) {
  const done = items.filter((i) => i.done).length;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm", className)} role="group" aria-label={`${title}: ${done} of ${items.length} done`}>
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-ivory-mute" aria-hidden="true">
        {done}/{items.length}
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
        {items.map((i) => (
          <li key={i.label} className={cn("flex items-center gap-2 transition-colors", i.done ? "text-ivory" : "text-ivory-mute")}>
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                i.done ? "border-accent bg-accent text-ink-950" : "border-ivory-mute/60",
              )}
              aria-hidden="true"
            >
              {i.done && <Icon name="check" size={10} strokeWidth={3} />}
            </span>
            <span>
              {i.label}
              <span className="sr-only">{i.done ? " — done" : " — not yet"}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
