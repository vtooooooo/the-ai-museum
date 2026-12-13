import { cn } from "@/lib/cn";

/**
 * Atlas, the fictional AI companion. Deliberately not a face: an orb whose rings
 * represent capability level (1–10). Each level adds one ring.
 */
export function AtlasOrb({ level, size = 72, className, label = true }: { level: number; size?: number; className?: string; label?: boolean }) {
  const rings = Math.max(1, Math.min(10, level));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={cn("shrink-0 text-brass", className)}
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label ? `Atlas, a fictional AI companion, capability level ${rings} of 10` : undefined}
    >
      <defs>
        <radialGradient id="atlas-core" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#F4EEE3" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#CBAA6F" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#CBAA6F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="15" fill="url(#atlas-core)" />
      {Array.from({ length: rings }, (_, i) => (
        <circle
          key={i}
          cx="50"
          cy="50"
          r={19 + i * 3.1}
          fill="none"
          stroke="currentColor"
          strokeWidth={i === rings - 1 ? 1.2 : 0.7}
          strokeOpacity={0.9 - i * 0.06}
          strokeDasharray={i % 2 ? "2 3" : undefined}
        />
      ))}
    </svg>
  );
}
