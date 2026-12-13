"use client";

import { completedExhibitCount, stampDate } from "@/lib/progress/derive";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { StampSeal, type StampGallery } from "./StampSeal";

export function GalleryStamp({ gallery }: { gallery: StampGallery }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const done = hydrated ? completedExhibitCount(progress, gallery.id) : 0;
  const date = hydrated ? stampDate(progress, gallery.id) : null;
  const earned = date !== null;
  return (
    <div className="flex items-center gap-5">
      <StampSeal gallery={gallery} earned={earned} date={date} size={96} />
      <div aria-live="polite">
        <p className="font-display text-xl text-ivory">{earned ? "Stamp collected" : `${done} of 4 exhibits complete`}</p>
        <p className="mt-1 max-w-xs text-sm text-ivory-mute">
          {earned ? `“${gallery.stamp.motto}” is in your passport.` : "Finish all four, in any order, to collect this gallery's passport stamp."}
        </p>
      </div>
    </div>
  );
}
