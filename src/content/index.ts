import { g01 } from "./galleries/g01-wake-up";
import { g02 } from "./galleries/g02-work-out";
import { g03 } from "./galleries/g03-get-ready";
import { g04 } from "./galleries/g04-eat-breakfast";
import { g05 } from "./galleries/g05-start-work";
import { g06 } from "./galleries/g06-fix-a-problem";
import { g07 } from "./galleries/g07-travel-back-home";
import { g08 } from "./galleries/g08-cook-dinner";
import { g09 } from "./galleries/g09-play-a-game";
import { g10 } from "./galleries/g10-get-ready-to-sleep";
import { WING_BY_ID, WINGS } from "./wings";
import type { Exhibit, ExhibitId, Gallery, GalleryId, Wing, WingId } from "./types";

export const GALLERIES: readonly Gallery[] = [g01, g02, g03, g04, g05, g06, g07, g08, g09, g10];

export const GALLERY_BY_ID = Object.fromEntries(GALLERIES.map((g) => [g.id, g])) as Record<GalleryId, Gallery>;

export const ALL_EXHIBITS: readonly Exhibit[] = GALLERIES.flatMap((g) => g.exhibits);

export const EXHIBIT_BY_ID = Object.fromEntries(ALL_EXHIBITS.map((e) => [e.id, e])) as Record<ExhibitId, Exhibit>;

export { WINGS, WING_BY_ID };

export function getGalleryBySlug(slug: string): Gallery | undefined {
  return GALLERIES.find((g) => g.slug === slug);
}

export function getExhibitBySlug(gallery: Gallery, slug: string): Exhibit | undefined {
  return gallery.exhibits.find((e) => e.slug === slug);
}

export function getWing(id: WingId): Wing {
  return WING_BY_ID[id];
}

export function galleryPath(g: Gallery): string {
  return `/galleries/${g.slug}`;
}

export function badgePath(g: Gallery): string {
  return `/galleries/${g.slug}/badge`;
}

export function exhibitPath(e: Exhibit): string {
  return `/galleries/${GALLERY_BY_ID[e.galleryId].slug}/${e.slug}`;
}

export function wingPath(id: WingId): string {
  return `/wings/${id}`;
}

/** The day, in order: 6:00 AM → 10:30 PM. */
export function nextGallery(g: Gallery): Gallery | null {
  return GALLERIES[g.number] ?? null;
}

export function previousGallery(g: Gallery): Gallery | null {
  return g.number > 1 ? (GALLERIES[g.number - 2] ?? null) : null;
}

export function nextExhibit(e: Exhibit): Exhibit | null {
  return (GALLERY_BY_ID[e.galleryId].exhibits as readonly Exhibit[])[e.number] ?? null;
}

export function previousExhibit(e: Exhibit): Exhibit | null {
  return e.number > 1 ? ((GALLERY_BY_ID[e.galleryId].exhibits as readonly Exhibit[])[e.number - 2] ?? null) : null;
}

export function galleriesInWing(id: WingId): Gallery[] {
  return GALLERIES.filter((g) => g.wingId === id);
}
