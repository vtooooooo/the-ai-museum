import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g01Exhibits: GalleryRegistry = {
  "g01-e1": dynamic(() => import("./PredictionMachine")),
  "g01-e2": dynamic(() => import("./ConfidenceTrap")),
  "g01-e3": dynamic(() => import("./MemoryChamber")),
  "g01-e4": dynamic(() => import("./TwoKinds")),
};
