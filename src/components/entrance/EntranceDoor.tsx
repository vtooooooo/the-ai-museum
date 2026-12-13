"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import type { Catalog } from "@/content/catalog";
import { resumeTarget } from "@/lib/progress/derive";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Motif } from "@/components/museum/Motif";
import { cn } from "@/lib/cn";

/**
 * The entrance interaction: the museum doors open onto the first gallery.
 * Under reduced motion the doors don't animate; navigation is immediate.
 */
export function EntranceActions({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const progress = useProgress();
  const hydrated = useHydrated();
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const first = catalog.galleries[0]!;
  const resume = hydrated ? resumeTarget(progress) : null;
  const resumeGallery = resume ? catalog.galleries.find((g) => g.id === resume.gallery) : undefined;
  const resumeExhibit = resume?.exhibit ? resumeGallery?.exhibits.find((e) => e.id === resume.exhibit) : undefined;

  function enter() {
    if (reduce) {
      router.push(first.href);
      return;
    }
    setOpening(true);
    window.setTimeout(() => router.push(first.href), 900);
  }

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Button variant="primary" size="lg" iconRight="arrow-right" onClick={enter} style={{ ["--accent" as string]: "#CBAA6F" }}>
          Step inside
        </Button>
        <ButtonLink href="/map" variant="ghost" size="lg" icon="map">
          Museum map
        </ButtonLink>
      </div>
      {resumeGallery && (
        <p className="mt-5 text-sm text-ivory-dim" data-testid="continue">
          Welcome back{progress.visitorName ? `, ${progress.visitorName}` : ""}.{" "}
          {resume?.exhibit === null ? (
            <Link className="text-brass underline underline-offset-4" href="/passport">
              Every exhibit complete — see your passport
            </Link>
          ) : (
            <Link className="text-brass underline underline-offset-4" href={resumeExhibit?.href ?? resumeGallery.href}>
              Continue: {resumeExhibit ? `${resumeExhibit.title} · ` : ""}
              {resumeGallery.title}
            </Link>
          )}
        </p>
      )}
      <DoorOverlay open={opening} />
    </>
  );
}

function DoorOverlay({ open }: { open: boolean }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none fixed inset-0 z-50", !open && "hidden")}>
      <div className="absolute inset-y-0 left-0 w-1/2 bg-ink-950 [animation:door-left_.9s_var(--ease-museum)_forwards] border-r border-brass/40" />
      <div className="absolute inset-y-0 right-0 w-1/2 bg-ink-950 [animation:door-right_.9s_var(--ease-museum)_forwards] border-l border-brass/40" />
      <style>{`
        @keyframes door-left { from { transform: translateX(-100%) } to { transform: translateX(0) } }
        @keyframes door-right { from { transform: translateX(100%) } to { transform: translateX(0) } }
      `}</style>
    </div>
  );
}

/** The illustrated archway: a doorway into a field of words and light. */
export function Archway() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[30rem]">
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="arch-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0915F" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#6F96F0" stopOpacity="0.18" />
            <stop offset="75%" stopColor="#A98CF2" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#E8AC48" stopOpacity="0.28" />
          </linearGradient>
          <clipPath id="arch-clip">
            <path d="M70 480 V200 a130 130 0 0 1 260 0 V480 Z" />
          </clipPath>
        </defs>
        <path d="M70 480 V200 a130 130 0 0 1 260 0 V480 Z" fill="url(#arch-light)" />
        <g clipPath="url(#arch-clip)" className="text-ivory">
          <g className="animate-drift" style={{ transformOrigin: "200px 300px" }} opacity="0.55">
            <Motif id="constellation" x={40} y={110} width={320} height={320} />
          </g>
          {["predict", "context", "agent", "tools", "verify", "connect", "skills", "value"].map((w, i) => (
            <text
              key={w}
              x={110 + (i % 2) * 120 + (i % 3) * 14}
              y={170 + i * 38}
              fontFamily="var(--font-mono)"
              fontSize="12"
              letterSpacing="2"
              fill="#F4EEE3"
              opacity={0.3 + (i % 3) * 0.15}
            >
              {w}
            </text>
          ))}
        </g>
        <path d="M70 480 V200 a130 130 0 0 1 260 0 V480" fill="none" stroke="#CBAA6F" strokeWidth="2" />
        <path d="M48 480 V196 a152 152 0 0 1 304 0 V480" fill="none" stroke="#CBAA6F" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M20 480 H380" stroke="#CBAA6F" strokeWidth="2" />
        <path d="M150 480 L120 500 M250 480 L280 500" stroke="#CBAA6F" strokeOpacity="0.3" />
      </svg>
    </div>
  );
}
