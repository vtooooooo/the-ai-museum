"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={cn("rounded-[10px] border hairline", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full min-h-11 items-center justify-between gap-4 px-4 py-3 text-left text-ivory"
      >
        <span>{summary}</span>
        <Icon name="chevron-down" className={cn("shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      <div id={id} hidden={!open} className="border-t hairline px-4 py-4">
        {children}
      </div>
    </div>
  );
}
