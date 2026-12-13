import dynamic from "next/dynamic";
import type { GalleryRegistry } from "../types";

export const g06Exhibits: GalleryRegistry = {
  "g06-e1": dynamic(() => import("./AutonomyConsole")),
  "g06-e2": dynamic(() => import("./SafetyCheckpoint")),
  "g06-e3": dynamic(() => import("./AutomationScheduler")),
  "g06-e4": dynamic(() => import("./VerificationCenter")),
};
