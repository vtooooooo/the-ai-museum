import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g07Exhibits: GalleryRegistry = {
  "g07-e1": dynamic(() => import("./UniversalConnector")),
  "g07-e2": dynamic(() => import("./FollowTheSignal")),
  "g07-e3": dynamic(() => import("./ThreeDoors")),
  "g07-e4": dynamic(() => import("./ConnectionInspector")),
};
