import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/** Shows the exhibit's completion criteria as live, ticking steps. */
export function Checklist({ items, className, title = "To complete this exhibit" }: { items: Array<{ label: string; done: boolean }>; className?: string; title?: string }) {
  const done = items.filter((i) => i.done).length;
  return (
    <div className={cn("rounded-[10px] border hairline bg-ink-950/60 p-4", className)}>
      <p className="eyebrow mb-2">
        {title} · {done}/{items.length}
      </p>
      <ul className="space-y-1.5 text-sm">
        {items.map((i) => (
          <li key={i.label} className={cn("flex items-start gap-2", i.done ? "text-ivory" : "text-ivory-mute")}>
            <span
              className={cn(
                "mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border",
                i.done ? "border-accent bg-accent text-ink-950" : "border-line",
              )}
              aria-hidden="true"
            >
              {i.done && <Icon name="check" size={11} strokeWidth={2.5} />}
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
