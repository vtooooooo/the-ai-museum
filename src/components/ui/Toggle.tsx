"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
  className,
  inline = false,
}: {
  label: ReactNode;
  description?: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  className?: string;
  /** Size to content instead of filling the row. */
  inline?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex min-h-11 items-center justify-between gap-4 rounded-[10px] py-2.5 text-left transition-colors hover:bg-ivory/[0.03] disabled:opacity-40",
        inline ? "w-auto px-2" : "w-full",
        className,
      )}
    >
      <span>
        <span className="block text-sm font-medium text-ivory">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ivory-mute">{description}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked ? "border-accent bg-accent" : "border-ivory-mute/60 bg-ink-800",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4.5 w-4.5 rounded-full transition-[left]",
            checked ? "left-[22px] bg-ink-950" : "left-0.5 bg-ivory-mute",
          )}
        />
      </span>
      <span className="sr-only">{checked ? "On" : "Off"}</span>
    </button>
  );
}
