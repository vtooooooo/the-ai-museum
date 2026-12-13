"use client";

import Link from "next/link";
import { useState } from "react";
import type { Catalog, CatalogGallery } from "@/content/catalog";
import type { GalleryId } from "@/content/types";
import { cn } from "@/lib/cn";
import { completedExhibitCount, galleryStatus, type GalleryStatus } from "@/lib/progress/derive";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { Icon } from "@/components/ui/Icon";
import { Motif } from "./Motif";

const STATUS_TEXT: Record<GalleryStatus, string> = {
  available: "Not yet visited",
  visited: "Visited",
  "in-progress": "In progress",
  completed: "Completed — stamp collected",
};

const ROOM_R = 50;
const WING_ANGLES = [-90, -18, 54, 126, 198];

function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [Math.round(r * Math.cos(a) * 10) / 10, Math.round(r * Math.sin(a) * 10) / 10];
}

/**
 * The floor plan: a central atrium with five wings radiating outward, two galleries each.
 * Rooms are real links (keyboard-focusable); hovering or focusing shows details.
 * A text list beneath provides the same information without the diagram.
 */
export function MuseumMap({ catalog }: { catalog: Catalog }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const [focus, setFocus] = useState<GalleryId>("g01");
  const byId = Object.fromEntries(catalog.galleries.map((g) => [g.id, g])) as Record<GalleryId, CatalogGallery>;
  const status = (id: GalleryId): GalleryStatus => (hydrated ? galleryStatus(progress, id) : "available");
  const focused = byId[focus];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
      <div className="relative mx-auto w-full max-w-[44rem]">
        <svg viewBox="-460 -430 920 860" className="w-full" role="group" aria-label="Museum floor plan: a central atrium with five wings of two galleries each">
          <defs>
            <radialGradient id="atrium-glow">
              <stop offset="0%" stopColor="#CBAA6F" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#CBAA6F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r="420" fill="none" stroke="#3B362F" strokeDasharray="1 7" />
          <circle r="120" fill="url(#atrium-glow)" />
          {catalog.wings.map((wing, wi) => {
            const angle = WING_ANGLES[wi] ?? 0;
            const [cx1, cy1] = polar(78, angle);
            const [cx2, cy2] = polar(178, angle);
            const [lx, ly] = polar(372, angle);
            return (
              <g key={wing.id}>
                <line x1={cx1} y1={cy1} x2={cx2} y2={cy2} stroke={wing.accent} strokeOpacity="0.45" strokeWidth="14" strokeLinecap="round" />
                {wing.galleries.map((gid, gi) => {
                  const g = byId[gid];
                  const [x, y] = polar(255, angle + (gi === 0 ? -16 : 16));
                  const [jx, jy] = polar(190, angle);
                  const st = status(gid);
                  const done = hydrated ? completedExhibitCount(progress, gid) : 0;
                  const C = 2 * Math.PI * (ROOM_R - 6);
                  return (
                    <g key={gid}>
                      <line x1={jx} y1={jy} x2={x} y2={y} stroke={g.accent} strokeOpacity="0.4" strokeWidth="6" strokeLinecap="round" />
                      <Link
                        href={g.href}
                        aria-label={`Gallery ${String(g.number).padStart(2, "0")}: ${g.title}, Wing ${wing.numeral} ${wing.name}. ${STATUS_TEXT[st]}. ${done} of 4 exhibits complete.`}
                        onMouseEnter={() => setFocus(gid)}
                        onFocus={() => setFocus(gid)}
                        className="group outline-none"
                        data-map-room={gid}
                        data-status={st}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={ROOM_R}
                          fill={st === "completed" ? g.accent : "#151311"}
                          fillOpacity={st === "completed" ? 0.92 : 1}
                          stroke={g.accent}
                          strokeWidth={focus === gid ? 3 : 1.5}
                          strokeDasharray={st === "available" ? "5 6" : undefined}
                          className="transition-[stroke-width] group-focus-visible:[stroke:#CBAA6F] group-focus-visible:[stroke-width:4]"
                        />
                        {st === "in-progress" && (
                          <circle
                            cx={x}
                            cy={y}
                            r={ROOM_R - 6}
                            fill="none"
                            stroke={g.accent}
                            strokeWidth="5"
                            strokeDasharray={`${(done / 4) * C} ${C}`}
                            transform={`rotate(-90 ${x} ${y})`}
                          />
                        )}
                        <g color={st === "completed" ? "#0E0D0C" : g.accent} opacity={st === "completed" ? 0.5 : 0.55}>
                          <Motif id={g.motif} x={x - 30} y={y - 30} width={60} height={60} />
                        </g>
                        <text
                          x={x}
                          y={y + 9}
                          textAnchor="middle"
                          fontFamily="var(--font-display)"
                          fontSize="28"
                          fill={st === "completed" ? "#0E0D0C" : "#F4EEE3"}
                        >
                          {String(g.number).padStart(2, "0")}
                        </text>
                      </Link>
                    </g>
                  );
                })}
                <text x={lx} y={ly - 8} textAnchor="middle" fontFamily="var(--font-display)" fontSize="26" fill={wing.accent}>
                  {wing.numeral}
                </text>
                <text x={lx} y={ly + 16} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="2.5" fill={wing.accent}>
                  {wing.name.toUpperCase()}
                </text>
              </g>
            );
          })}
          <circle r="64" fill="#0E0D0C" stroke="#CBAA6F" strokeWidth="1.5" />
          <text y="-6" textAnchor="middle" fontFamily="var(--font-display)" fontSize="20" fill="#F4EEE3">Atrium</text>
          <text y="16" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="2" fill="#A69D8E">YOU ARE HERE</text>
        </svg>
      </div>

      <aside aria-live="polite" className="rounded-[14px] border hairline bg-ink-900/70 p-6" style={{ ["--accent" as string]: focused.accent }}>
        <p className="eyebrow">
          {catalog.wings.find((w) => w.id === focused.wingId)?.numeral} · {catalog.wings.find((w) => w.id === focused.wingId)?.name} · Gallery {String(focused.number).padStart(2, "0")}
        </p>
        <h2 className="mt-2 font-display text-3xl text-ivory">{focused.title}</h2>
        <p className="mt-2 text-sm text-accent">{STATUS_TEXT[status(focus)]}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {focused.exhibits.map((e) => {
            const done = hydrated && progress.exhibits[e.id]?.completedAt;
            return (
              <li key={e.id}>
                <Link href={e.href} className="flex items-center gap-2 text-ivory-dim hover:text-ivory">
                  <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border text-[10px]", done ? "border-accent bg-accent text-ink-950" : "border-line")}>
                    {done ? <Icon name="check" size={12} /> : e.number}
                  </span>
                  {e.title}
                  <span className="sr-only">{done ? "(completed)" : ""}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href={focused.href}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-ink-950 hover:brightness-110"
        >
          Enter gallery <Icon name="arrow-right" size={16} />
        </Link>
        <ul aria-label="Map legend" className="mt-6 grid grid-cols-2 gap-2 border-t hairline pt-4 text-xs text-ivory-mute">
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-full border border-dashed border-ivory-mute" /> Not yet visited</li>
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-full border border-ivory-mute" /> Visited</li>
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-ivory-mute border-r-transparent" /> In progress</li>
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-full bg-ivory-mute" /> Completed</li>
        </ul>
      </aside>
    </div>
  );
}

/** Text equivalent of the floor plan. */
export function MuseumDirectory({ catalog }: { catalog: Catalog }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <div className="grid gap-px overflow-hidden rounded-[14px] border hairline bg-line md:grid-cols-5">
      {catalog.wings.map((w) => (
        <section key={w.id} className="bg-ink-950 p-5" aria-labelledby={`dir-${w.id}`}>
          <p className="eyebrow" style={{ color: w.accent }}>Wing {w.numeral}</p>
          <h3 id={`dir-${w.id}`} className="mt-1 font-display text-xl text-ivory">
            <Link href={w.href} className="hover:underline underline-offset-4">{w.name}</Link>
          </h3>
          <p className="mt-1 text-xs text-ivory-mute">{w.theme}</p>
          <ul className="mt-4 space-y-3">
            {w.galleries.map((gid) => {
              const g = catalog.galleries.find((x) => x.id === gid)!;
              const st = hydrated ? galleryStatus(progress, gid) : "available";
              const done = hydrated ? completedExhibitCount(progress, gid) : 0;
              return (
                <li key={gid}>
                  <Link href={g.href} className="group block" data-directory-gallery={gid}>
                    <span className="font-mono text-xs text-ivory-mute">{String(g.number).padStart(2, "0")}</span>{" "}
                    <span className="text-ivory group-hover:underline underline-offset-4">{g.title}</span>
                    <span className="mt-0.5 block text-xs" style={{ color: g.accent }}>
                      {STATUS_TEXT[st]} · {done}/4
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
