import { g01 } from "./galleries/g01-hall-of-intelligence";
import { g02 } from "./galleries/g02-human-advantage";
import { g03 } from "./galleries/g03-engine-room";
import { g04 } from "./galleries/g04-agent-laboratory";
import { g05 } from "./galleries/g05-builders-workshop";
import { g06 } from "./galleries/g06-mission-control";
import { g07 } from "./galleries/g07-connection-hub";
import { g08 } from "./galleries/g08-skills-library";
import { g09 } from "./galleries/g09-delivery-studio";
import { g10 } from "./galleries/g10-future-enterprise";
import { WING_BY_ID, WINGS } from "./wings";
import type { ExhibitId, ExhibitMeta, Gallery, GalleryId, Wing, WingId } from "./types";

export const GALLERIES: readonly Gallery[] = [g01, g02, g03, g04, g05, g06, g07, g08, g09, g10];

export const GALLERY_BY_ID = Object.fromEntries(GALLERIES.map((g) => [g.id, g])) as Record<GalleryId, Gallery>;

export const ALL_EXHIBITS: readonly ExhibitMeta[] = GALLERIES.flatMap((g) => g.exhibits);

export const EXHIBIT_BY_ID = Object.fromEntries(ALL_EXHIBITS.map((e) => [e.id, e])) as Record<ExhibitId, ExhibitMeta>;

export { WINGS, WING_BY_ID };

export function getGalleryBySlug(slug: string): Gallery | undefined {
  return GALLERIES.find((g) => g.slug === slug);
}

export function getExhibitBySlug(gallery: Gallery, slug: string): ExhibitMeta | undefined {
  return gallery.exhibits.find((e) => e.slug === slug);
}

export function getWing(id: WingId): Wing {
  return WING_BY_ID[id];
}

export function galleryPath(g: Gallery): string {
  return `/galleries/${g.slug}`;
}

export function exhibitPath(e: ExhibitMeta): string {
  return `/galleries/${GALLERY_BY_ID[e.galleryId].slug}/${e.slug}`;
}

export function wingPath(id: WingId): string {
  return `/wings/${id}`;
}

/** The recommended sequential journey: G01 → G10. */
export function nextGallery(g: Gallery): Gallery | null {
  return GALLERIES[g.number] ?? null;
}

export function previousGallery(g: Gallery): Gallery | null {
  return g.number > 1 ? (GALLERIES[g.number - 2] ?? null) : null;
}

export function nextExhibit(e: ExhibitMeta): ExhibitMeta | null {
  const g = GALLERY_BY_ID[e.galleryId];
  return (g.exhibits as readonly ExhibitMeta[])[e.number] ?? null;
}

export function galleriesInWing(id: WingId): Gallery[] {
  return GALLERIES.filter((g) => g.wingId === id);
}
