import { GALLERIES, WINGS } from "./index";
import type { ExhibitId, GalleryId, MotifId, WingId } from "./types";

/**
 * A slim, serialisable view of the collection for client components (map, passport, header).
 * Built on the server and passed as props so the client bundle doesn't carry all museum text.
 */
export interface CatalogExhibit {
  id: ExhibitId;
  number: number;
  title: string;
  href: string;
}
export interface CatalogGallery {
  id: GalleryId;
  number: number;
  title: string;
  wingId: WingId;
  accent: string;
  motif: MotifId;
  time: string;
  href: string;
  badgeHref: string;
  badge: { name: string };
  exhibits: CatalogExhibit[];
}
export interface CatalogWing {
  id: WingId;
  numeral: string;
  name: string;
  theme: string;
  accent: string;
  href: string;
  galleries: [GalleryId, GalleryId];
}
export interface Catalog {
  wings: CatalogWing[];
  galleries: CatalogGallery[];
}

export function buildCatalog(): Catalog {
  return {
    wings: WINGS.map((w) => ({
      id: w.id,
      numeral: w.numeral,
      name: w.name,
      theme: w.theme,
      accent: w.accent,
      href: `/wings/${w.id}`,
      galleries: [w.galleries[0], w.galleries[1]],
    })),
    galleries: GALLERIES.map((g) => ({
      id: g.id,
      number: g.number,
      title: g.title,
      wingId: g.wingId,
      accent: g.accent,
      motif: g.motif,
      time: g.time,
      href: `/galleries/${g.slug}`,
      badgeHref: `/galleries/${g.slug}/badge`,
      badge: g.badge,
      exhibits: g.exhibits.map((e) => ({
        id: e.id,
        number: e.number,
        title: e.title,
        href: `/galleries/${g.slug}/${e.slug}`,
      })),
    })),
  };
}
