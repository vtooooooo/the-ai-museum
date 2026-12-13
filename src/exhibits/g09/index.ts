import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g09Exhibits: GalleryRegistry = {
  "g09-e1": dynamic(() => import("./FindTheOpportunity")),
  "g09-e2": dynamic(() => import("./DesignThePilot")),
  "g09-e3": dynamic(() => import("./ProveTheValue")),
  "g09-e4": dynamic(() => import("./HandoffChallenge")),
};
