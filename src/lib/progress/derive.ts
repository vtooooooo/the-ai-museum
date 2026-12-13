/**
 * Derived progress. Deliberately independent of the (large) content module so that
 * client bundles only need IDs: every gallery has exactly four exhibits, e1–e4.
 */
import { GALLERY_IDS, type ExhibitId, type GalleryId } from "@/content/types";
import type { ProgressState } from "./schema";

export type GalleryStatus = "available" | "visited" | "in-progress" | "completed";

export const EXHIBITS_PER_GALLERY = 4;

export function exhibitIdsOf(g: GalleryId): ExhibitId[] {
  return [1, 2, 3, 4].map((n) => `${g}-e${n}` as ExhibitId);
}

export const ALL_EXHIBIT_IDS: readonly ExhibitId[] = GALLERY_IDS.flatMap(exhibitIdsOf);

export function isExhibitComplete(state: ProgressState, id: ExhibitId): boolean {
  return state.exhibits[id]?.completedAt !== undefined;
}

export function completedExhibitCount(state: ProgressState, g: GalleryId): number {
  return exhibitIdsOf(g).filter((id) => isExhibitComplete(state, id)).length;
}

export function isGalleryComplete(state: ProgressState, g: GalleryId): boolean {
  return completedExhibitCount(state, g) === EXHIBITS_PER_GALLERY;
}

export function galleryStatus(state: ProgressState, g: GalleryId): GalleryStatus {
  const done = completedExhibitCount(state, g);
  if (done === EXHIBITS_PER_GALLERY) return "completed";
  if (done > 0 || exhibitIdsOf(g).some((id) => state.exhibits[id])) return "in-progress";
  if (state.galleries[g]) return "visited";
  return "available";
}

/** When the stamp was earned: the moment the last of the four exhibits was completed. */
export function stampDate(state: ProgressState, g: GalleryId): number | null {
  if (!isGalleryComplete(state, g)) return null;
  return Math.max(...exhibitIdsOf(g).map((id) => state.exhibits[id]?.completedAt ?? 0));
}

export function stampsEarned(state: ProgressState): GalleryId[] {
  return GALLERY_IDS.filter((g) => isGalleryComplete(state, g));
}

export function overallProgress(state: ProgressState) {
  const exhibitsDone = ALL_EXHIBIT_IDS.filter((id) => isExhibitComplete(state, id)).length;
  const exhibitsTotal = ALL_EXHIBIT_IDS.length;
  return {
    exhibitsDone,
    exhibitsTotal,
    stamps: stampsEarned(state).length,
    percent: Math.round((exhibitsDone / exhibitsTotal) * 100),
  };
}

export function hasAnyProgress(state: ProgressState): boolean {
  return Object.keys(state.exhibits).length > 0 || Object.keys(state.galleries).length > 0;
}

function lastTouched(state: ProgressState, g: GalleryId): number {
  return Math.max(state.galleries[g]?.visitedAt ?? 0, ...exhibitIdsOf(g).map((id) => state.exhibits[id]?.visitedAt ?? 0));
}

/**
 * Where a returning visitor should resume: the first incomplete exhibit of the most recently
 * visited gallery; if that gallery is complete, the next incomplete gallery in sequence.
 * Returns null for first-time visitors, and { exhibit: null } when everything is complete.
 */
export function resumeTarget(state: ProgressState): { gallery: GalleryId; exhibit: ExhibitId | null } | null {
  if (!hasAnyProgress(state)) return null;
  const touched = GALLERY_IDS.filter((g) => lastTouched(state, g) > 0).sort((a, b) => lastTouched(state, b) - lastTouched(state, a));
  let gallery = touched[0];
  if (!gallery) return null;
  if (isGalleryComplete(state, gallery)) {
    const startAt = GALLERY_IDS.indexOf(gallery);
    const ordered = [...GALLERY_IDS.slice(startAt + 1), ...GALLERY_IDS.slice(0, startAt)];
    const next = ordered.find((g) => !isGalleryComplete(state, g));
    if (!next) return { gallery, exhibit: null };
    gallery = next;
  }
  const exhibit = exhibitIdsOf(gallery).find((id) => !isExhibitComplete(state, id)) ?? null;
  return { gallery, exhibit };
}
