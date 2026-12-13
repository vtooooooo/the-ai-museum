import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g04Exhibits: GalleryRegistry = {
  "g04-e1": dynamic(() => import("./BuildAnAgent")),
  "g04-e2": dynamic(() => import("./ToolCabinet")),
  "g04-e3": dynamic(() => import("./ContextLaboratory")),
  "g04-e4": dynamic(() => import("./ManagedAgentStation")),
};
