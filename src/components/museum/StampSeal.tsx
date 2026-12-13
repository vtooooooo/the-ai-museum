import type { Gallery } from "@/content/types";

export type StampGallery = Pick<Gallery, "id" | "number" | "accent" | "motif" | "stamp">;
import { cn } from "@/lib/cn";
import { Motif } from "./Motif";

/** A passport stamp: gallery motif inside a ring of text. Rendered faded when not earned. */
export function StampSeal({
  gallery,
  earned,
  date,
  size = 140,
  className,
}: {
  gallery: StampGallery;
  earned: boolean;
  date?: number | null;
  size?: number;
  className?: string;
}) {
  const pathId = `stamp-ring-${gallery.id}`;
  const dateText = earned && date ? new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Not yet collected";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${gallery.stamp.label} stamp — ${earned ? `collected ${dateText}` : "not yet collected"}`}
      className={cn("shrink-0", className)}
      style={{ color: earned ? gallery.accent : "#5b544a" }}
    >
      <defs>
        <path id={pathId} d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
      </defs>
      <g transform={earned ? `rotate(${(gallery.number * 37) % 24 - 12} 100 100)` : undefined}>
        <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={earned ? undefined : "4 6"} />
        <circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <text fontFamily="var(--font-mono)" fontSize="11.5" letterSpacing="2.6" fill="currentColor">
          <textPath href={`#${pathId}`} startOffset="2%">
            {`THE AI MUSEUM · GALLERY ${String(gallery.number).padStart(2, "0")} · ${gallery.stamp.label.toUpperCase()} ·`}
          </textPath>
        </text>
        <g opacity={earned ? 1 : 0.5}>
          <Motif id={gallery.motif} x={52} y={52} width={96} height={96} />
        </g>
        {earned && (
          <text x="100" y="178" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.5" fill="currentColor">
            {dateText.toUpperCase()}
          </text>
        )}
      </g>
    </svg>
  );
}
