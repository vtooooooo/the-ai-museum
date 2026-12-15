"use client";

import Link from "next/link";
import type { ExhibitId, GalleryId } from "@/content/types";
import { UI } from "@/content/ui";
import { cn } from "@/lib/cn";
import { completedExhibitCount, isGalleryComplete, overallProgress, stampDate } from "@/lib/progress/derive";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StampSeal, type StampGallery } from "@/components/museum/StampSeal";
import { useDay } from "@/lib/day/store";
import { recap } from "@/lib/day/recap";

export interface Room {
  id: ExhibitId;
  number: number;
  title: string;
  href: string;
}

/** Start → the first unfinished exhibit; once all four are done → the badge. */
export function GalleryStart({ gallery, rooms, badgeHref }: { gallery: GalleryId; rooms: Room[]; badgeHref: string }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const done = (r: Room) => hydrated && progress.exhibits[r.id]?.completedAt !== undefined;
  const all = hydrated && isGalleryComplete(progress, gallery);
  const firstOpen = rooms.find((r) => !done(r)) ?? rooms[0]!;
  const started = rooms.some(done);
  return (
    <>
      <div className="mt-12">
        <ButtonLink href={all ? badgeHref : firstOpen.href} variant="primary" size="lg" iconRight="arrow-right">
          {all ? UI.badge.earned : started ? UI.continue : UI.start}
        </ButtonLink>
      </div>
      <ol className="mt-16 max-w-xl divide-y divide-line/50 border-y border-line/50" aria-label="Exhibits">
        {rooms.map((r) => (
          <li key={r.id}>
            <Link
              href={r.href}
              data-exhibit-link={r.id}
              aria-label={`Exhibit ${r.number}: ${r.title}${done(r) ? ". Done" : ""}`}
              className="group flex min-h-14 items-center gap-4 py-2"
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs",
                  done(r) ? "bg-accent text-ink-950" : "border border-line text-ivory-mute",
                )}
              >
                {done(r) ? <Icon name="check" size={13} /> : r.number}
              </span>
              <span className="text-lg text-ivory-dim transition-colors group-hover:text-ivory">{r.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The gallery's badge: collected once all four exhibits are done (any answers count). */
export function BadgeView({
  gallery,
  summary,
  rooms,
  next,
  isLast,
}: {
  gallery: StampGallery & { title: string };
  summary: string;
  rooms: Room[];
  next: { href: string; label: string } | null;
  isLast: boolean;
}) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const date = hydrated ? stampDate(progress, gallery.id) : null;
  const earned = date !== null;
  const done = hydrated ? completedExhibitCount(progress, gallery.id) : 0;
  const open = rooms.filter((r) => !(hydrated && progress.exhibits[r.id]?.completedAt !== undefined));
  const finale = isLast && hydrated && overallProgress(progress).stamps === 10;

  return (
    <div className="flex flex-col items-center text-center">
      <div className={cn(earned && "animate-rise")}>
        <StampSeal gallery={gallery} earned={earned} date={date} size={220} />
      </div>
      <h1 className="mt-10 font-display text-[clamp(2.4rem,6vw,4rem)] leading-none text-ivory" data-badge={gallery.id} data-earned={earned}>
        {gallery.badge.name}
      </h1>
      {!hydrated ? null : earned ? (
        <>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">{UI.badge.earned}</p>
          <p className="mt-8 max-w-xl text-xl text-ivory-dim">{summary}</p>
          {finale ? (
            <div className="mt-14">
              <p className="font-display text-3xl text-ivory">{UI.badge.finale}</p>
              <DayRecap />
              <p className="mt-10 text-ivory-dim">{UI.badge.finaleLine}</p>
              <div className="mt-8">
                <ButtonLink href="/passport" variant="primary" size="lg" icon="passport">
                  {UI.badge.passport}
                </ButtonLink>
              </div>
            </div>
          ) : (
            next && (
              <div className="mt-12">
                <ButtonLink href={next.href} variant="primary" size="lg" iconRight="arrow-right">
                  {next.label}
                </ButtonLink>
              </div>
            )
          )}
        </>
      ) : (
        <>
          <p className="mt-6 max-w-md text-lg text-ivory-dim" role="status">
            {UI.badge.notYet(done)}
          </p>
          <ul className="mt-8 space-y-2">
            {open.map((r) => (
              <li key={r.id}>
                <Link href={r.href} className="inline-flex min-h-11 items-center gap-2 text-ivory underline decoration-accent/50 underline-offset-4 hover:decoration-accent">
                  {r.number}. {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Your actual day, one line per moment you lived through. */
function DayRecap() {
  const lines = recap(useDay()).filter((l) => l.real);
  if (lines.length === 0) return null;
  return (
    <ol className="mx-auto mt-8 max-w-xl space-y-2 text-left" data-day-recap>
      {lines.map((l) => (
        <li key={l.time} className="grid grid-cols-[5rem_1fr] gap-3 text-sm">
          <span className="font-mono text-accent">{l.time}</span>
          <span className="text-ivory-dim">{l.text}</span>
        </li>
      ))}
    </ol>
  );
}
