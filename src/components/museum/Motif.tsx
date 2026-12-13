import type { MotifId } from "@/content/types";

/**
 * Original line-art motifs, one per gallery. Pure SVG, drawn in currentColor.
 * Deterministic geometry (no randomness) so server and client render identically.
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

// Deterministic pseudo-random sequence for star fields.
function seq(n: number, seed: number): number[] {
  const out: number[] = [];
  let x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    out.push(x / 233280);
  }
  return out;
}

const stars = (() => {
  const r = seq(80, 7);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 40; i++) pts.push([30 + (r[i * 2] ?? 0) * 340, 30 + (r[i * 2 + 1] ?? 0) * 340]);
  return pts;
})();

const constellationPath: Array<[number, number]> = [
  [70, 250], [120, 190], [175, 210], [205, 140], [260, 120], [300, 170], [340, 150],
];

function gear(cx: number, cy: number, r: number, teeth: number) {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.84;
    const a2 = a + Math.PI / (teeth * 2);
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    pts.push(`${(cx + rr * Math.cos(a2)).toFixed(1)},${(cy + rr * Math.sin(a2)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const MOTIFS: Record<MotifId, React.ReactNode> = {
  constellation: (
    <g>
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.8 : 1} fill="currentColor" stroke="none" opacity={0.35 + (i % 4) * 0.12} />
      ))}
      <polyline points={constellationPath.map((p) => p.join(",")).join(" ")} strokeWidth={1.2} opacity={0.8} />
      {constellationPath.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={5} fill="currentColor" stroke="none" />
          <circle cx={x} cy={y} r={12} strokeWidth={0.8} opacity={0.5} />
        </g>
      ))}
      <path d="M205 140 L215 250 M215 250 L175 210 M215 250 L270 285" strokeWidth={0.8} strokeDasharray="3 5" opacity={0.6} />
      <circle cx={215} cy={250} r={3} fill="currentColor" stroke="none" opacity={0.7} />
      <circle cx={270} cy={285} r={3} fill="currentColor" stroke="none" opacity={0.7} />
    </g>
  ),
  overlap: (
    <g>
      <circle cx={160} cy={200} r={105} strokeWidth={1.4} />
      <circle cx={240} cy={200} r={105} strokeWidth={1.4} />
      <path d="M200 102.9 A105 105 0 0 1 200 297.1 A105 105 0 0 1 200 102.9 Z" fill="currentColor" fillOpacity={0.16} strokeWidth={0.8} />
      {[130, 160, 190, 220, 250, 280].map((y) => {
        const half = Math.sqrt(Math.max(0, 105 * 105 - (y - 200) * (y - 200))) - 40;
        return half > 0 ? <line key={y} x1={200 - half} y1={y} x2={200 + half} y2={y} strokeWidth={0.7} opacity={0.6} /> : null;
      })}
      <circle cx={160} cy={200} r={4} fill="currentColor" stroke="none" />
      <circle cx={240} cy={200} r={4} fill="currentColor" stroke="none" />
      <path d="M60 330 H340" strokeWidth={0.8} opacity={0.5} />
    </g>
  ),
  gears: (
    <g strokeWidth={1.3}>
      <polygon points={gear(150, 180, 90, 14)} />
      <circle cx={150} cy={180} r={30} />
      <circle cx={150} cy={180} r={8} fill="currentColor" stroke="none" />
      <polygon points={gear(278, 262, 60, 10)} opacity={0.8} />
      <circle cx={278} cy={262} r={18} opacity={0.8} />
      <path d="M20 340 H160 V300 H380" opacity={0.55} strokeWidth={1} />
      <path d="M20 352 H172 V312 H380" opacity={0.35} strokeWidth={1} />
      <circle cx={330} cy={110} r={32} opacity={0.7} />
      <path d="M330 110 L350 92" strokeWidth={1.6} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.8 + i * 0.175);
        return <line key={i} x1={330 + 26 * Math.cos(a)} y1={110 + 26 * Math.sin(a)} x2={330 + 32 * Math.cos(a)} y2={110 + 32 * Math.sin(a)} opacity={0.7} />;
      })}
    </g>
  ),
  orbit: (
    <g strokeWidth={1.2}>
      <ellipse cx={200} cy={200} rx={160} ry={60} transform="rotate(-20 200 200)" />
      <ellipse cx={200} cy={200} rx={160} ry={60} transform="rotate(40 200 200)" opacity={0.7} />
      <ellipse cx={200} cy={200} rx={160} ry={60} transform="rotate(100 200 200)" opacity={0.45} />
      <circle cx={200} cy={200} r={26} fill="currentColor" fillOpacity={0.15} />
      <circle cx={200} cy={200} r={8} fill="currentColor" stroke="none" />
      {[
        [349, 146], [83, 291], [262, 343], [138, 57],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6} fill="currentColor" stroke="none" opacity={0.85 - i * 0.12} />
      ))}
    </g>
  ),
  drafting: (
    <g strokeWidth={1}>
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`v${i}`} x1={40 + i * 32} y1={40} x2={40 + i * 32} y2={360} opacity={0.18} />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`h${i}`} x1={40} y1={40 + i * 32} x2={360} y2={40 + i * 32} opacity={0.18} />
      ))}
      <path d="M200 90 L130 320 M200 90 L280 320" strokeWidth={1.6} />
      <circle cx={200} cy={90} r={9} strokeWidth={1.6} />
      <path d="M120 290 A120 120 0 0 0 290 290" strokeWidth={1.2} strokeDasharray="4 6" />
      <rect x={70} y={330} width={260} height={18} strokeWidth={1.2} />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={`r${i}`} x1={80 + i * 20} y1={330} x2={80 + i * 20} y2={i % 2 ? 338 : 342} />
      ))}
    </g>
  ),
  radar: (
    <g strokeWidth={1.1}>
      {[150, 112, 75, 38].map((r) => (
        <circle key={r} cx={200} cy={200} r={r} opacity={0.55} />
      ))}
      <line x1={50} y1={200} x2={350} y2={200} opacity={0.3} />
      <line x1={200} y1={50} x2={200} y2={350} opacity={0.3} />
      <path d="M200 200 L200 50 A150 150 0 0 1 306 94 Z" fill="currentColor" fillOpacity={0.16} stroke="none" />
      <line x1={200} y1={200} x2={306} y2={94} strokeWidth={1.6} />
      {[
        [252, 128], [130, 245], [276, 262], [168, 120],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={4} fill="currentColor" stroke="none" />
          <circle cx={x} cy={y} r={10} opacity={0.4} />
        </g>
      ))}
    </g>
  ),
  switchboard: (
    <g strokeWidth={1.1}>
      {[90, 150, 210, 270, 330].map((y, i) => (
        <g key={`l${y}`}>
          <circle cx={60} cy={y} r={9} />
          <path d={`M69 ${y} C 130 ${y}, 150 200, 186 200`} opacity={0.7 - i * 0.06} />
        </g>
      ))}
      {[110, 170, 230, 290].map((y) => (
        <g key={`r${y}`}>
          <circle cx={340} cy={y} r={9} />
          <path d={`M331 ${y} C 270 ${y}, 250 200, 214 200`} opacity={0.65} />
        </g>
      ))}
      <circle cx={200} cy={200} r={22} strokeWidth={1.6} />
      <circle cx={200} cy={200} r={9} fill="currentColor" stroke="none" />
      <circle cx={200} cy={200} r={40} opacity={0.3} strokeDasharray="2 6" />
    </g>
  ),
  shelves: (
    <g strokeWidth={1.1}>
      {[150, 250, 350].map((y) => (
        <line key={y} x1={40} y1={y} x2={360} y2={y} strokeWidth={1.6} />
      ))}
      {[
        [0, 88], [1, 104], [2, 80], [3, 96], [4, 70], [5, 100], [6, 90], [7, 76], [8, 98],
      ].map(([i, h]) => (
        <rect key={`a${i}`} x={52 + (i as number) * 32} y={150 - (h as number)} width={24} height={h as number} rx={2} opacity={0.5 + ((i as number) % 3) * 0.18} />
      ))}
      {[
        [0, 70], [1, 92], [2, 84], [3, 66], [4, 94], [5, 78],
      ].map(([i, h]) => (
        <rect key={`b${i}`} x={60 + (i as number) * 34} y={250 - (h as number)} width={26} height={h as number} rx={2} opacity={0.45 + ((i as number) % 2) * 0.25} />
      ))}
      <path d="M268 250 L300 172 L324 182 L294 250" opacity={0.8} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={`c${i}`} x={56 + i * 44} y={350 - 60 - (i % 3) * 14} width={30} height={60 + (i % 3) * 14} rx={2} opacity={0.35 + (i % 3) * 0.2} />
      ))}
    </g>
  ),
  steps: (
    <g strokeWidth={1.3}>
      <path d="M40 340 H110 V280 H180 V220 H250 V160 H320 V100 H360" />
      <path d="M40 330 C 140 320, 220 230, 360 70" strokeDasharray="4 6" opacity={0.7} />
      {[
        [110, 280], [180, 220], [250, 160], [320, 100],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={5} fill="currentColor" stroke="none" />
      ))}
      <path d="M360 70 l-14 2 m14 -2 l-4 13" strokeWidth={1.6} />
      <line x1={40} y1={360} x2={360} y2={360} opacity={0.4} />
    </g>
  ),
  horizon: (
    <g strokeWidth={1.2}>
      <path d="M90 250 A110 110 0 0 1 310 250" strokeWidth={1.6} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i + 1) * (Math.PI / 10);
        return <line key={i} x1={200 + 128 * Math.cos(a)} y1={250 + 128 * Math.sin(a)} x2={200 + 150 * Math.cos(a)} y2={250 + 150 * Math.sin(a)} opacity={0.6} />;
      })}
      <path d="M30 300 V262 H62 V240 H92 V270 H118 V214 H150 V250 H176 V228 H214 V256 H238 V206 H270 V246 H300 V232 H336 V262 H370 V300" opacity={0.85} />
      {[300, 318, 334, 348].map((y, i) => (
        <line key={y} x1={30 + i * 24} y1={y} x2={370 - i * 24} y2={y} opacity={0.5 - i * 0.1} />
      ))}
    </g>
  ),
};
