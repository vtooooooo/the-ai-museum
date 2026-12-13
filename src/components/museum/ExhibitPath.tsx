"use client";

import Link from "next/link";
import type { ExhibitId } from "@/content/types";
import { cn } from "@/lib/cn";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { Icon } from "@/components/ui/Icon";

export interface PathExhibit {
  id: ExhibitId;
  number: number;
  title: string;
  kicker: string;
  mechanic: string;
  href: string;
}

/** The gallery's four rooms, drawn as a walking route rather than a card grid. */
export function ExhibitPath({ exhibits }: { exhibits: PathExhibit[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <ol className="relative grid gap-6 md:grid-cols-4 md:gap-4">
      <span aria-hidden="true" className="absolute left-[27px] top-4 bottom-4 w-px bg-line md:left-4 md:right-4 md:top-[27px] md:bottom-auto md:h-px md:w-auto" />
      {exhibits.map((e, i) => {
        const rec = hydrated ? progress.exhibits[e.id] : undefined;
        const state = rec?.completedAt ? "completed" : rec ? "visited" : "new";
        return (
          <li key={e.id} className={cn("relative", i % 2 === 1 && "md:mt-14")}>
            <Link
              href={e.href}
              className="group flex gap-4 rounded-[12px] p-1 md:flex-col md:gap-3"
              aria-label={`Exhibit ${e.number}: ${e.title}. ${state === "completed" ? "Completed." : state === "visited" ? "Started." : "Not started."}`}
            >
              <span
                className={cn(
                  "relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 bg-ink-950 font-display text-xl transition-colors",
                  state === "completed" ? "border-accent bg-accent text-ink-950" : "border-accent/60 text-accent group-hover:border-accent",
                )}
              >
                {state === "completed" ? <Icon name="check" size={22} /> : String(e.number).padStart(2, "0")}
              </span>
              <span className="block">
                <span className="eyebrow block">{e.mechanic}</span>
                <span className="mt-1 block font-display text-2xl leading-tight text-ivory group-hover:text-accent">
                  {e.title}
                </span>
                <span className="mt-1 block text-sm text-ivory-dim">{e.kicker}</span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-ivory-mute">
                  {state === "completed" ? "Completed — replay" : state === "visited" ? "In progress — continue" : "Enter exhibit"}
                  <Icon name="arrow-right" size={13} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
