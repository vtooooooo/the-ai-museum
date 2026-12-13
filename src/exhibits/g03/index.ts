import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g03Exhibits: GalleryRegistry = {
  "g03-e1": dynamic(() => import("./BehindTheConversation")),
  "g03-e2": dynamic(() => import("./ChooseYourEngine")),
  "g03-e3": dynamic(() => import("./BuildThePlatform")),
  "g03-e4": dynamic(() => import("./ResourceControlPanel")),
};
