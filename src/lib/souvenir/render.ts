/**
 * Client-side souvenir renderer (Canvas 2D). No network, no server.
 * Output: 1200×630 PNG, sized for social sharing.
 */

export interface SouvenirStamp {
  number: number;
  label: string;
  accent: string;
  earned: boolean;
  /** Serialised SVG of the gallery motif (stroke colour baked in), or null. */
  motifSvg: string | null;
}

export interface SouvenirData {
  name: string;
  exhibitsDone: number;
  exhibitsTotal: number;
  stamps: SouvenirStamp[];
  date: Date;
}

export const SOUVENIR_SIZE = { width: 1200, height: 630 } as const;

export const DISCLAIMER = "An independent educational exhibition · Not an official Anthropic credential or certification";

export function souvenirTitle(data: SouvenirData): string {
  return data.stamps.every((s) => s.earned) ? "Completion souvenir" : "Explorer’s journey card";
}

export function souvenirFilename(data: SouvenirData): string {
  const slug = data.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `ai-museum-${slug ? `${slug}-` : ""}souvenir.png`;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

interface FontStacks {
  display: string;
  sans: string;
  mono: string;
}

/** Read the site's font stacks from CSS (next/font generates the family names). */
function fontStacks(): FontStacks {
  const fallback = { display: "Georgia, serif", sans: "system-ui, sans-serif", mono: "ui-monospace, monospace" };
  if (typeof document === "undefined") return fallback;
  const css = getComputedStyle(document.documentElement);
  const read = (v: string, f: string) => css.getPropertyValue(v).trim() || f;
  return { display: read("--font-display", fallback.display), sans: read("--font-sans", fallback.sans), mono: read("--font-mono", fallback.mono) };
}

async function ensureFonts(f: FontStacks) {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await Promise.all([document.fonts.load(`400 64px ${f.display}`), document.fonts.load(`400 20px ${f.sans}`), document.fonts.load(`400 14px ${f.mono}`)]);
  } catch {
    /* fall back to system fonts */
  }
}

export async function renderSouvenir(canvas: HTMLCanvasElement, data: SouvenirData): Promise<void> {
  const fonts = fontStacks();
  const DISPLAY = fonts.display;
  const SANS = fonts.sans;
  const MONO = fonts.mono;
  await ensureFonts(fonts);
  const { width: W, height: H } = SOUVENIR_SIZE;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");

  // Wall
  ctx.fillStyle = "#0E0D0C";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.78, 0, 20, W * 0.78, 0, 700);
  glow.addColorStop(0, "rgba(203,170,111,0.20)");
  glow.addColorStop(1, "rgba(203,170,111,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Frame
  ctx.strokeStyle = "rgba(203,170,111,0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = "rgba(203,170,111,0.25)";
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // Arch mark
  ctx.strokeStyle = "#CBAA6F";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 128);
  ctx.lineTo(80, 100);
  ctx.arc(98, 100, 18, Math.PI, 0);
  ctx.lineTo(116, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(98, 100, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#CBAA6F";
  ctx.fill();

  // Titles
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#A69D8E";
  ctx.font = `500 15px ${MONO}`;
  ctx.fillText(souvenirTitle(data).toUpperCase().split("").join(" "), 134, 106);
  ctx.fillStyle = "#F4EEE3";
  ctx.font = `400 76px ${DISPLAY}`;
  ctx.fillText("The AI Museum", 76, 210);
  ctx.fillStyle = "#CBAA6F";
  ctx.font = `italic 400 28px ${DISPLAY}`;
  ctx.fillText("From artificial intelligence to human possibility.", 78, 256);

  // Visitor
  const name = data.name.trim() || "A curious visitor";
  ctx.fillStyle = "#CFC6B6";
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText("Presented to", 78, 318);
  ctx.fillStyle = "#F4EEE3";
  ctx.font = `400 44px ${DISPLAY}`;
  ctx.fillText(name.length > 32 ? `${name.slice(0, 31)}…` : name, 76, 368);

  const earned = data.stamps.filter((s) => s.earned).length;
  ctx.fillStyle = "#CFC6B6";
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(`${data.exhibitsDone} of ${data.exhibitsTotal} exhibits explored · ${earned} of ${data.stamps.length} gallery stamps`, 78, 410);
  ctx.fillStyle = "#A69D8E";
  ctx.font = `400 15px ${MONO}`;
  ctx.fillText(data.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toUpperCase(), 78, 444);

  // Stamps: two rows of five
  const cols = 5;
  const r = 44;
  const gap = 104;
  const rowGap = 124;
  const startX = W - 76 - (cols - 1) * gap - r;
  const startY = 318;
  const motifs = await Promise.all(
    data.stamps.map((s) => (s.earned && s.motifSvg ? loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(s.motifSvg)}`) : Promise.resolve(null))),
  );
  data.stamps.forEach((s, i) => {
    const cx = startX + (i % cols) * gap;
    const cy = startY + Math.floor(i / cols) * rowGap;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (s.earned) {
      ctx.fillStyle = `${s.accent}22`;
      ctx.fill();
      ctx.strokeStyle = s.accent;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = "#5B544A";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    const img = motifs[i];
    if (img) ctx.drawImage(img, cx - 28, cy - 28, 56, 56);
    ctx.fillStyle = s.earned ? "#F4EEE3" : "#7A7266";
    ctx.font = `500 13px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(String(s.number).padStart(2, "0"), cx, cy + r + 20);
    ctx.restore();
  });
  ctx.textAlign = "left";

  // Footer disclaimer
  ctx.fillStyle = "#A69D8E";
  ctx.font = `400 15px ${SANS}`;
  ctx.fillText(DISCLAIMER, 78, H - 70);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
}

export async function shareBlob(blob: Blob, filename: string, text: string): Promise<"shared" | "unsupported" | "cancelled"> {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (!nav.share || !nav.canShare || !nav.canShare({ files: [file] })) return "unsupported";
  try {
    await nav.share({ files: [file], title: "The AI Museum", text });
    return "shared";
  } catch {
    return "cancelled";
  }
}
