import { GALLERY_IDS, type ExhibitId, type GalleryId } from "@/content/types";

export const STORAGE_KEY = "ai-museum:progress";
/**
 * v2: "A Day in Your Life". The forty exhibits were rebuilt, so v1 progress is migrated:
 * a gallery that was fully completed keeps its four completions (its badge), partly
 * completed galleries keep their visits but not their completions. See migrateV1.
 */
export const SCHEMA_VERSION = 2;

export interface ExhibitRecord {
  visitedAt: number;
  completedAt?: number;
}

export interface ProgressState {
  version: typeof SCHEMA_VERSION;
  visitorName: string;
  galleries: Partial<Record<GalleryId, { visitedAt: number }>>;
  exhibits: Partial<Record<ExhibitId, ExhibitRecord>>;
}

export const MAX_NAME_LENGTH = 40;

export function emptyProgress(): ProgressState {
  return { version: SCHEMA_VERSION, visitorName: "", galleries: {}, exhibits: {} };
}

const GALLERY_SET = new Set<string>(GALLERY_IDS);
const EXHIBIT_RE = /^(g0[1-9]|g10)-e[1-4]$/;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/** Remove control characters and clamp length. Names are display-only and stay on this device. */
export function sanitizeName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, MAX_NAME_LENGTH);
}

/**
 * Parse anything that came out of storage into a valid ProgressState.
 * Unknown IDs, malformed records and wrong versions are dropped, never thrown.
 */
export function parseProgress(raw: string | null): { state: ProgressState; recovered: boolean } {
  if (raw === null || raw === "") return { state: emptyProgress(), recovered: false };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { state: emptyProgress(), recovered: true };
  }
  if (!isRecord(data) || (data.version !== SCHEMA_VERSION && data.version !== 1)) {
    return { state: emptyProgress(), recovered: true };
  }
  const fromV1 = data.version === 1;
  const state = emptyProgress();
  let dirty = false;
  state.visitorName = sanitizeName(data.visitorName);

  if (isRecord(data.galleries)) {
    for (const [id, rec] of Object.entries(data.galleries)) {
      if (GALLERY_SET.has(id) && isRecord(rec) && isTime(rec.visitedAt)) {
        state.galleries[id as GalleryId] = { visitedAt: rec.visitedAt };
      } else dirty = true;
    }
  } else if (data.galleries !== undefined) dirty = true;

  if (isRecord(data.exhibits)) {
    for (const [id, rec] of Object.entries(data.exhibits)) {
      if (EXHIBIT_RE.test(id) && isRecord(rec) && isTime(rec.visitedAt)) {
        const entry: ExhibitRecord = { visitedAt: rec.visitedAt };
        if (isTime(rec.completedAt)) entry.completedAt = rec.completedAt;
        state.exhibits[id as ExhibitId] = entry;
      } else dirty = true;
    }
  } else if (data.exhibits !== undefined) dirty = true;

  if (fromV1) migrateV1(state);
  return { state, recovered: dirty };
}

/** Keep completions only for galleries whose four v1 exhibits were all complete. */
export function migrateV1(state: ProgressState): void {
  for (const g of GALLERY_IDS) {
    const ids = [1, 2, 3, 4].map((n) => `${g}-e${n}` as ExhibitId);
    const whole = ids.every((id) => state.exhibits[id]?.completedAt !== undefined);
    if (whole) continue;
    for (const id of ids) {
      const rec = state.exhibits[id];
      if (rec) state.exhibits[id] = { visitedAt: rec.visitedAt };
    }
  }
}
