import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g05Exhibits: GalleryRegistry = {
  "g05-e1": dynamic(() => import("./ExplorePlanCodeCommit")),
  "g05-e2": dynamic(() => import("./PermissionGate")),
  "g05-e3": dynamic(() => import("./MemoryBoard")),
  "g05-e4": dynamic(() => import("./RepairWorkshop")),
};
