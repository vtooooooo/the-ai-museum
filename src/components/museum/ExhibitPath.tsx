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
  href: string;
}

/** The gallery's four rooms: a quiet numbered route, freely selectable, completion ticked. */
export function ExhibitPath({ exhibits }: { exhibits: PathExhibit[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {exhibits.map((e) => {
        const rec = hydrated ? progress.exhibits[e.id] : undefined;
        const state = rec?.completedAt ? "completed" : rec ? "visited" : "new";
        return (
          <li key={e.id} className="border-t hairline">
            <Link
              href={e.href}
              className="group flex gap-4 py-5"
              aria-label={`Exhibit ${e.number}: ${e.title}. ${state === "completed" ? "Completed." : state === "visited" ? "Started." : "Not started."}`}
              data-exhibit-link={e.id}
            >
              <span
                className={cn(
                  "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs transition-colors",
                  state === "completed" ? "bg-accent text-ink-950" : "text-accent ring-1 ring-accent/50 group-hover:ring-accent",
                )}
                aria-hidden="true"
              >
                {state === "completed" ? <Icon name="check" size={14} strokeWidth={2.5} /> : String(e.number).padStart(2, "0")}
              </span>
              <span className="block">
                <span className="block font-display text-xl leading-tight text-ivory transition-colors group-hover:text-accent">{e.title}</span>
                <span className="mt-1 block text-sm text-ivory-mute">{e.kicker}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
