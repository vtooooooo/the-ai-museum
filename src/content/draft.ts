import type { ExhibitMeta, ExhibitNumber, GalleryId } from "./types";

/**
 * TEMPORARY scaffolding used while a gallery's exhibits are being written.
 * tests/unit/content.test.ts fails while any exhibit still contains DRAFT text,
 * so nothing built with this helper can ship unnoticed.
 */
export function draftExhibit(
  galleryId: GalleryId,
  number: ExhibitNumber,
  slug: string,
  title: string,
  kicker: string,
): ExhibitMeta {
  return {
    id: `${galleryId}-e${number}`,
    galleryId,
    number,
    slug,
    title,
    kicker,
    objective: "DRAFT",
    mechanic: "DRAFT",
    learningObjectives: ["DRAFT"],
    completionCriteria: "DRAFT",
    sourceConcepts: [],
    revelation: { title: "DRAFT", body: ["DRAFT"] },
    deeper: [],
    reflection: "DRAFT",
    takeaway: "DRAFT",
  };
}
