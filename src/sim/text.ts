/**
 * Tiny, deterministic language helpers for the museum's simulated assistants.
 * They interpret a small set of supported requests; anything else gets a clarifying reply.
 */

export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9:.'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escape(w: string) {
  return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** True when any word or phrase appears as a whole word (simple plural "s" allowed). */
export function hasAny(text: string, words: readonly string[]): boolean {
  const t = norm(text);
  return words.some((w) => new RegExp(`(^|[^a-z])${escape(w)}(s|es)?($|[^a-z])`).test(t));
}

/** The first key whose words appear in the text. */
export function findKey<K extends string>(text: string, table: Record<K, readonly string[]>): K | null {
  for (const k of Object.keys(table) as K[]) if (hasAny(text, table[k])) return k;
  return null;
}

const NUMBER_WORDS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, "forty-five": 45, fifty: 50, sixty: 60, dozen: 12,
  half: 0.5, couple: 2, few: 3,
};

/** A number written as digits or a simple word ("two", "a dozen"). */
export function parseNumber(s: string): number | null {
  const t = norm(s);
  const d = t.match(/(\d+(?:\.\d+)?)/);
  if (d) return parseFloat(d[1]!);
  if (/\ba dozen\b/.test(t)) return 12;
  for (const [w, n] of Object.entries(NUMBER_WORDS)) if (new RegExp(`\\b${w}\\b`).test(t) && w !== "a" && w !== "an") return n;
  return null;
}

/** Durations: "20 min", "half an hour", "1 hour", "an hour". Returns minutes. */
export function parseMinutes(s: string): number | null {
  const t = norm(s);
  if (/half an? hour/.test(t)) return 30;
  if (/quarter of an hour/.test(t)) return 15;
  const h = t.match(/(\d+(?:\.\d+)?|an|one|two)\s*(?:hours?|hrs?|h)\b/);
  const m = t.match(/(\d+)\s*(?:minutes?|mins?|m)\b/);
  let total = 0;
  if (h) total += (h[1] === "an" || h[1] === "one" ? 1 : h[1] === "two" ? 2 : parseFloat(h[1]!)) * 60;
  if (m) total += parseInt(m[1]!, 10);
  if (!h && !m) {
    const w = t.match(/\b(five|ten|fifteen|twenty|thirty|forty-five|forty)\s*(?:minutes?|mins?)\b/);
    if (w) total = NUMBER_WORDS[w[1]!]!;
  }
  return total > 0 ? Math.round(total) : null;
}

/**
 * Clock times: "6:30", "6.30am", "7 am", "at 8", "by 9". Returns minutes after midnight.
 * Bare hours need a cue word (at/by/until/from/to) so "30 minutes" is never read as a time.
 * `prefer` decides bare hours without am/pm (morning times by default).
 */
export function parseTime(s: string, prefer: "am" | "pm" = "am"): number | null {
  const t = norm(s);
  if (/\bnoon\b|\bmidday\b/.test(t)) return 12 * 60;
  const re = /(?:^|[^\d])(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?(?![\d])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const hour = parseInt(m[1]!, 10);
    const min = m[2] ? parseInt(m[2], 10) : 0;
    const mer = m[3]?.replace(/\./g, "");
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 8);
    if (/^\s*(min|hour|hr|h\b|serving|slice|g\b|ml|x\b|set|rep)/.test(after)) continue;
    const prefix = t.slice(0, m.index + m[0].indexOf(m[1]!)).trimEnd();
    const cue = /\b(at|by|until|till|from|to|around|start|starts|begin|begins|is)$/.test(prefix);
    if (!m[2] && !mer && !cue) continue;
    if (hour > 23 || min > 59) continue;
    let h = hour;
    if (mer === "pm" && h < 12) h += 12;
    else if (mer === "am" && h === 12) h = 0;
    else if (!mer && h <= 12) {
      if (prefer === "pm" && h < 12) h += 12;
      if (prefer === "am" && h === 12) h = 12;
    }
    return h * 60 + min;
  }
  return null;
}

/** "6:30 AM" */
export function fmtTime(mins: number): string {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${ap}`;
}

/** "1 h 5 min" / "45 min" */
export function fmtDuration(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
}

/** Small deterministic PRNG (mulberry32) for puzzles — never Math.random. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** "1 hint", "2 hints". */
export function plural(n: number, word: string, many = `${word}s`): string {
  return `${n} ${n === 1 ? word : many}`;
}

/** Crude singular for kitchen words: "tomatoes" → "tomato", "slices" → "slice". */
export function singular(word: string): string {
  if (/oes$/.test(word)) return word.slice(0, -2);
  if (/ies$/.test(word)) return `${word.slice(0, -3)}y`;
  if (/[^s]s$/.test(word)) return word.slice(0, -1);
  return word;
}

/** "a", "a and b", "a, b and c". */
export function listing(items: string[]): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
