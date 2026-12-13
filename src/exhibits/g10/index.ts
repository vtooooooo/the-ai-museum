import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g10Exhibits: GalleryRegistry = {
  "g10-e1": dynamic(() => import("./EnterpriseBlueprint")),
  "g10-e2": dynamic(() => import("./JCurve")),
  "g10-e3": dynamic(() => import("./AdoptionStrategy")),
  "g10-e4": dynamic(() => import("./TransformationChallenge")),
};
