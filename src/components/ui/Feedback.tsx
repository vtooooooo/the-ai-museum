import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

export type Tone = "ok" | "warn" | "bad" | "info" | "neutral";

const TONE: Record<Tone, { icon: IconName; cls: string; label: string }> = {
  ok: { icon: "check", cls: "border-ok/50 text-ok", label: "Correct" },
  warn: { icon: "alert", cls: "border-warn/50 text-warn", label: "Careful" },
  bad: { icon: "cross", cls: "border-bad/50 text-bad", label: "Not quite" },
  info: { icon: "info", cls: "border-info/50 text-info", label: "Note" },
  neutral: { icon: "spark", cls: "border-line text-ivory-dim", label: "" },
};

/**
 * Visible + announced feedback. Always icon + words, never colour alone.
 * The container is a polite live region so state changes are read out.
 */
export function Feedback({
  tone = "neutral",
  title,
  children,
  className,
  live = true,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
  live?: boolean;
}) {
  const t = TONE[tone];
  return (
    <div
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
      data-tone={tone}
      className={cn("flex gap-3 rounded-[10px] border bg-ink-850/80 px-4 py-3 text-sm", t.cls, className)}
    >
      <Icon name={t.icon} className="mt-0.5 shrink-0" />
      <div className="text-ivory-dim">
        {title && <p className="font-semibold text-ivory">{title}</p>}
        {children && <div className={cn(title ? "mt-0.5" : "")}>{children}</div>}
      </div>
    </div>
  );
}

/** Inline status pill for items (e.g. per-claim verdicts). */
export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  const t = TONE[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs", t.cls)}>
      <Icon name={t.icon} size={13} />
      {children}
    </span>
  );
}
