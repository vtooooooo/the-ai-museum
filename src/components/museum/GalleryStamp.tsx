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
    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
      <StampSeal gallery={gallery} earned={earned} date={date} size={150} />
      <div aria-live="polite">
        <p className="eyebrow">Passport stamp</p>
        <p className="mt-1 font-display text-2xl text-ivory">{earned ? "Stamp collected" : `${done} of 4 exhibits complete`}</p>
        <p className="mt-1 max-w-sm text-sm text-ivory-dim">
          {earned
            ? `“${gallery.stamp.motto}” is now in your Explorer Passport.`
            : "Complete all four exhibits in this gallery to collect its stamp. Galleries are never locked — explore in any order."}
        </p>
      </div>
    </div>
  );
}
