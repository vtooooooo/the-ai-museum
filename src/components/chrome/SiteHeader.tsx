"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { overallProgress } from "@/lib/progress/derive";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { LogoMark } from "./Logo";

const NAV = [
  { href: "/map", label: "Map" },
  { href: "/passport", label: "Passport" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const progress = useProgress();
  const hydrated = useHydrated();
  const { exhibitsDone, exhibitsTotal, stamps } = overallProgress(progress);
  const pct = exhibitsDone / exhibitsTotal;
  const C = 2 * Math.PI * 9;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:gap-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-md sm:gap-2.5" aria-label="The AI Museum — entrance">
          <LogoMark />
          <span className="whitespace-nowrap font-display text-base tracking-tight text-ivory max-[22.5rem]:hidden sm:text-lg">
            The AI Museum
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-2">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-2.5 py-2 text-sm transition-colors sm:px-3",
                  active ? "bg-ink-800 text-ivory" : "text-ivory-dim hover:text-ivory",
                )}
              >
                {n.label}
              </Link>
            );
          })}
          <Link
            href="/passport"
            className="ml-1 hidden items-center gap-2 rounded-full border border-line px-2.5 py-1.5 text-xs text-ivory-dim hover:text-ivory sm:flex"
            aria-label={hydrated ? `${exhibitsDone}/${exhibitsTotal} exhibits complete, ${stamps} of 10 badges. Open your passport` : "Progress. Open your passport"}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <circle cx="11" cy="11" r="9" fill="none" stroke="var(--color-ink-700)" strokeWidth="2.5" />
              <circle
                cx="11"
                cy="11"
                r="9"
                fill="none"
                stroke="var(--color-brass)"
                strokeWidth="2.5"
                strokeDasharray={`${hydrated ? pct * C : 0} ${C}`}
                transform="rotate(-90 11 11)"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-mono" data-testid="header-progress">
              {hydrated ? `${exhibitsDone}/${exhibitsTotal}` : "—"}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
