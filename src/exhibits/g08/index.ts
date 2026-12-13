import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g08Exhibits: GalleryRegistry = {
  "g08-e1": dynamic(() => import("./TeachOnce")),
  "g08-e2": dynamic(() => import("./KnowledgeShelves")),
  "g08-e3": dynamic(() => import("./ExpertiseExchange")),
  "g08-e4": dynamic(() => import("./BrokenSkill")),
};
