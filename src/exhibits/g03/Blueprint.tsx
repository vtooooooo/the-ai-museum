import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Engine-room blueprint panel: a fine accent grid behind content. Purely decorative. */
export function Blueprint({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[6px] bg-ink-950/70 p-5 sm:p-8",
        "bg-[linear-gradient(var(--accent-soft)_1px,transparent_1px),linear-gradient(90deg,var(--accent-soft)_1px,transparent_1px)] bg-[size:24px_24px]",
        className,
      )}
    >
      {label && <p className="eyebrow mb-3 text-accent">{label}</p>}
      {children}
    </div>
  );
}
