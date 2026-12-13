"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * One part of a multi-part exhibit. Progressive disclosure without locks: a later part opens by itself
 * once the earlier one is done (`ready`), and the visitor can always open it sooner.
 */
export function ExhibitPart({
  number,
  title,
  intro,
  ready = true,
  children,
  className,
}: {
  number: number;
  title: ReactNode;
  /** One or two sentences: what to do in this part. */
  intro?: ReactNode;
  /** When false the part stays folded until the visitor opens it. */
  ready?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [openedEarly, setOpenedEarly] = useState(false);
  const open = ready || openedEarly;
  return (
    <section aria-labelledby={`part-${number}`} className={cn(number > 1 && "mt-16 border-t hairline pt-10", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id={`part-${number}`} className={cn("font-display text-2xl leading-tight", open ? "text-ivory" : "text-ivory-mute")}>
          <span className="mr-3 font-mono text-sm text-accent">{String(number).padStart(2, "0")}</span>
          {title}
        </h2>
        {!open && (
          <button
            type="button"
            onClick={() => setOpenedEarly(true)}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ivory-mute underline-offset-4 hover:text-ivory hover:underline"
          >
            Opens when you finish the part above · open now <Icon name="chevron-down" size={14} />
          </button>
        )}
      </div>
      {open && (
        <div className="animate-rise">
          {intro && <p className="mt-2 max-w-2xl text-ivory-dim">{intro}</p>}
          <div className="mt-6">{children}</div>
        </div>
      )}
    </section>
  );
}
