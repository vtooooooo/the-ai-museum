import { cn } from "@/lib/cn";

export type SimKind = "simulation" | "fictional" | "illustrative" | "course";

const TEXT: Record<SimKind, { short: string; long: string }> = {
  simulation: { short: "Educational simulation", long: "Prewritten responses — not a live AI." },
  fictional: { short: "Fictional", long: "Nova Industries and its data are invented." },
  illustrative: { short: "Illustrative numbers", long: "Simplified figures that follow stated rules — not measurements." },
  course: { short: "As taught in the course", long: "Product details change; verify against current documentation." },
};

export function SimLabel({ kind = "simulation", className, compact = false }: { kind?: SimKind; className?: string; compact?: boolean }) {
  const t = TEXT[kind];
  return (
    <span
      data-sim-label={kind}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-dashed border-ivory-mute/50 px-3 py-1 text-xs text-ivory-mute",
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
      <span>
        <strong className="font-semibold text-ivory-dim">{t.short}</strong>
        {!compact && <span className="hidden sm:inline"> · {t.long}</span>}
      </span>
    </span>
  );
}
