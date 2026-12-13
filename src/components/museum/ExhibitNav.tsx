"use client";

import Link from "next/link";
import type { ExhibitId } from "@/content/types";
import { cn } from "@/lib/cn";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { Icon } from "@/components/ui/Icon";

export interface NavExhibit {
  id: ExhibitId;
  number: number;
  title: string;
  href: string;
}

/**
 * A thin strip above every exhibit: where you are (gallery), which room (1–4, freely selectable,
 * completion ticked), and the way back to the map. Nothing is locked.
 */
export function ExhibitNav({
  galleryNumber,
  galleryTitle,
  galleryHref,
  exhibits,
  currentId,
}: {
  galleryNumber: number;
  galleryTitle: string;
  galleryHref: string;
  exhibits: NavExhibit[];
  currentId: ExhibitId;
}) {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <nav aria-label="Exhibits in this gallery" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
      <Link href={galleryHref} className="group inline-flex items-center gap-2 text-ivory-dim hover:text-ivory">
        <Icon name="arrow-left" size={15} className="transition-transform group-hover:-translate-x-0.5" />
        <span>
          <span className="font-mono text-xs text-accent">{String(galleryNumber).padStart(2, "0")}</span> {galleryTitle}
        </span>
      </Link>
      <div className="flex items-center gap-4">
        <ol className="flex items-center gap-1.5">
          {exhibits.map((e) => {
            const rec = hydrated ? progress.exhibits[e.id] : undefined;
            const done = rec?.completedAt !== undefined;
            const current = e.id === currentId;
            return (
              <li key={e.id}>
                <Link
                  href={e.href}
                  aria-current={current ? "page" : undefined}
                  aria-label={`Exhibit ${e.number}: ${e.title}${done ? ". Completed" : ""}`}
                  title={e.title}
                  data-exhibit-step={e.id}
                  data-done={done}
                  className={cn(
                    "flex h-11 min-w-11 items-center justify-center rounded-full px-2 font-mono text-xs transition-colors",
                    current ? "bg-accent text-ink-950" : done ? "text-accent hover:bg-accent-soft" : "text-ivory-mute hover:bg-ivory/[0.05] hover:text-ivory",
                  )}
                >
                  {done && !current ? <Icon name="check" size={14} strokeWidth={2.5} /> : String(e.number).padStart(2, "0")}
                </Link>
              </li>
            );
          })}
        </ol>
        <Link href="/map" className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-ivory-mute hover:text-ivory" aria-label="Museum map">
          <Icon name="map" size={16} />
          <span className="hidden sm:inline">Map</span>
        </Link>
      </div>
    </nav>
  );
}
