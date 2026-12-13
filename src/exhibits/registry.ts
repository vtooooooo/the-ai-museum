import type { ExhibitId } from "@/content/types";
import { g01Exhibits } from "./g01";
import { g02Exhibits } from "./g02";
import { g03Exhibits } from "./g03";
import { g04Exhibits } from "./g04";
import { g05Exhibits } from "./g05";
import { g06Exhibits } from "./g06";
import { g07Exhibits } from "./g07";
import { g08Exhibits } from "./g08";
import { g09Exhibits } from "./g09";
import { g10Exhibits } from "./g10";
import type { ExhibitComponent, GalleryRegistry } from "./types";

/** Each entry is a next/dynamic component, so exhibit code loads only on its own page. */
export const EXHIBIT_REGISTRY: GalleryRegistry = {
  ...g01Exhibits,
  ...g02Exhibits,
  ...g03Exhibits,
  ...g04Exhibits,
  ...g05Exhibits,
  ...g06Exhibits,
  ...g07Exhibits,
  ...g08Exhibits,
  ...g09Exhibits,
  ...g10Exhibits,
};

export function getExhibitComponent(id: ExhibitId): ExhibitComponent | undefined {
  return EXHIBIT_REGISTRY[id];
}
