import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g02Exhibits: GalleryRegistry = {
  "g02-e1": dynamic(() => import("./DelegationDesk")),
  "g02-e2": dynamic(() => import("./InstructionStudio")),
  "g02-e3": dynamic(() => import("./ReviewRoom")),
  "g02-e4": dynamic(() => import("./BuildersJourney")),
};
