"use client";

import { useEffect } from "react";
import type { GalleryId } from "@/content/types";
import { progressActions } from "@/lib/progress/hooks";

/** Records that the visitor entered a gallery (for the map's "visited" state). */
export function GalleryVisit({ id }: { id: GalleryId }) {
  useEffect(() => {
    progressActions().visitGallery(id);
  }, [id]);
  return null;
}
