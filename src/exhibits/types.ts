import type { ComponentType } from "react";
import type { ExhibitId } from "@/content/types";

export interface ExhibitProps {
  /** Call once the exhibit's completion criteria are met. Safe to call more than once. */
  onComplete: () => void;
  /** True if the visitor completed this exhibit on an earlier visit (replay mode). */
  previouslyCompleted: boolean;
}

export type ExhibitComponent = ComponentType<ExhibitProps>;
export type GalleryRegistry = Partial<Record<ExhibitId, ExhibitComponent>>;
