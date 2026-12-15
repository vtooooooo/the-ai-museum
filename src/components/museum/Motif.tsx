import type { ReactNode } from "react";
import type { MotifId } from "@/content/types";

/**
 * Original line-art motifs, one per moment of the day. Pure SVG in currentColor,
 * deterministic so server and client render identically. Also used inside badges.
 */
export function Motif({
  id,
  className,
  title,
  ...box
}: {
  id: MotifId;
  className?: string;
  title?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      viewBox="0 0 400 400"
      {...box}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {MOTIFS[id]}
    </svg>
  );
}

const rays = Array.from({ length: 7 }, (_, i) => {
  const a = Math.PI + (i * Math.PI) / 6;
  const r1 = 120;
  const r2 = 160;
  return `M${200 + r1 * Math.cos(a)} ${250 + r1 * Math.sin(a)}L${200 + r2 * Math.cos(a)} ${250 + r2 * Math.sin(a)}`;
}).join("");

const MOTIFS: Record<MotifId, ReactNode> = {
  // 6:00 — sunrise over the horizon
  sunrise: (
    <>
      <path d="M110 250a90 90 0 01180 0" />
      <path d={rays} />
      <path d="M50 250h300M100 295h200M150 335h100" />
    </>
  ),
  // 6:30 — a heartbeat line
  pulse: (
    <>
      <path d="M40 210h80l30-70 45 150 35-110 25 30h105" />
      <circle cx="200" cy="200" r="150" opacity="0.35" />
    </>
  ),
  // 7:30 — a shirt on a hanger
  shirt: (
    <>
      <path d="M200 70a22 22 0 1122 22v18" />
      <path d="M222 110l-120 50h196l-76-50" opacity="0.5" />
      <path d="M150 160l-70 40 30 50 40-20v130h140V230l40 20 30-50-70-40c-10 20-30 30-50 30s-40-10-50-30z" />
    </>
  ),
  // 8:00 — a steaming cup
  cup: (
    <>
      <path d="M100 190h170v70a70 70 0 01-70 70h-30a70 70 0 01-70-70z" />
      <path d="M270 210h20a35 35 0 010 70h-25" />
      <path d="M150 150c-15-20 15-35 0-60M200 150c-15-20 15-35 0-60M250 150c-15-20 15-35 0-60" />
      <path d="M80 355h220" />
    </>
  ),
  // 9:00 — a laptop with a checklist
  laptop: (
    <>
      <rect x="95" y="100" width="210" height="140" rx="12" />
      <path d="M60 280h280l-20 30H80z" />
      <path d="M130 145l12 12 22-24M180 145h90M130 195l12 12 22-24M180 195h70" />
    </>
  ),
  // 2:00 — a wrench
  wrench: (
    <>
      <path d="M262 82a70 70 0 00-80 95L80 280a30 30 0 0042 42l103-102a70 70 0 0095-80l-42 42-42-12-12-42z" />
      <circle cx="102" cy="300" r="6" />
    </>
  ),
  // 5:30 — a road home
  road: (
    <>
      <path d="M150 340l40-260M250 340l-40-260" />
      <path d="M200 320v-30M200 250v-25M200 190v-20M200 140v-14" />
      <path d="M60 340h280" />
      <path d="M300 120l25-25 25 25v35h-50z" opacity="0.6" />
    </>
  ),
  // 7:00 — a pot on the stove
  pot: (
    <>
      <path d="M90 190h220v80a50 50 0 01-50 50H140a50 50 0 01-50-50z" />
      <path d="M90 210H60M310 210h30M80 170h240" />
      <path d="M185 150c0-20 30-20 30 0" />
      <path d="M150 120c-10-15 10-25 0-40M250 120c-10-15 10-25 0-40" opacity="0.6" />
    </>
  ),
  // 8:30 — a pair of dice
  dice: (
    <>
      <rect x="70" y="140" width="130" height="130" rx="22" transform="rotate(-10 135 205)" />
      <rect x="210" y="130" width="120" height="120" rx="22" transform="rotate(12 270 190)" />
      <circle cx="110" cy="180" r="8" fill="currentColor" />
      <circle cx="135" cy="205" r="8" fill="currentColor" />
      <circle cx="160" cy="230" r="8" fill="currentColor" />
      <circle cx="248" cy="165" r="8" fill="currentColor" />
      <circle cx="292" cy="215" r="8" fill="currentColor" />
    </>
  ),
  // 10:30 — a crescent moon and stars
  moon: (
    <>
      <path d="M250 90a120 120 0 10 60 190A100 100 0 01250 90z" />
      <path d="M300 110v30M285 125h30M110 90v20M100 100h20M320 250v20M310 260h20" opacity="0.7" />
    </>
  ),
};
