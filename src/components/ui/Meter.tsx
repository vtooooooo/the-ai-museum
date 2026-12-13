import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Meter({
  label,
  value,
  max = 100,
  valueText,
  tone = "accent",
  className,
  thresholds,
}: {
  label: ReactNode;
  value: number;
  max?: number;
  valueText?: string;
  tone?: "accent" | "ok" | "warn" | "bad";
  className?: string;
  /** Optional marker positions (0..max) drawn on the track, e.g. a target. */
  thresholds?: Array<{ at: number; label: string }>;
}) {
  const labelId = useId();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const bar = { accent: "bg-accent", ok: "bg-ok", warn: "bg-warn", bad: "bg-bad" }[tone];
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={labelId} className="text-ivory-dim">{label}</span>
        <span className="font-mono text-ivory">{valueText ?? `${Math.round(value)} / ${max}`}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={valueText}
        className="relative h-2.5 overflow-hidden rounded-full bg-ink-800"
      >
        <div className={cn("h-full rounded-full transition-[width] duration-300", bar)} style={{ width: `${pct}%` }} />
        {thresholds?.map((t) => (
          <span
            key={t.label}
            title={t.label}
            className="absolute top-0 h-full w-0.5 bg-ivory"
            style={{ left: `${(t.at / max) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
