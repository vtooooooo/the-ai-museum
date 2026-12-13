"use client";

import { useState } from "react";
import { speakerName } from "@/content/characters";
import type { GalleryId, StoryLine } from "@/content/types";
import { cn } from "@/lib/cn";
import { progressActions, useProgress } from "@/lib/progress/hooks";
import { Button } from "@/components/ui/Button";
import { CharacterGlyph } from "./CharacterGlyph";

/**
 * A short, skippable dialogue scene. Lines reveal one at a time; the visitor can skip,
 * replay or read everything at once. Never blocks access to the exhibits.
 */
export function StoryScene({
  galleryId,
  setting,
  lines,
  atlasLevel,
}: {
  galleryId: GalleryId;
  setting: string;
  lines: StoryLine[];
  atlasLevel: number;
}) {
  const progress = useProgress();
  const seen = progress.storySeen[galleryId] === true;
  const [shown, setShown] = useState(1);
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);
  const collapsed = collapsedOverride ?? seen;
  const done = shown >= lines.length;

  function finish() {
    // Reveal the whole scene (the visitor stays in control of when to close it).
    setShown(lines.length);
    setCollapsedOverride(false);
    progressActions().markStorySeen(galleryId);
  }

  if (collapsed) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border hairline bg-ink-900/60 px-5 py-4">
        <p className="text-sm text-ivory-dim">
          <span className="eyebrow mr-2">The story</span>
          {setting}
        </p>
        <Button size="sm" variant="ghost" icon="play" onClick={() => { setShown(1); setCollapsedOverride(false); }}>
          Replay scene
        </Button>
      </div>
    );
  }

  return (
    <section aria-label="Story scene" className="rounded-[14px] border hairline bg-ink-900/70 p-5 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">{setting}</p>
        {!done && (
          <Button size="sm" variant="quiet" onClick={finish}>
            Skip scene
          </Button>
        )}
      </div>
      <ol className="space-y-4" aria-live="polite">
        {lines.slice(0, shown).map((line, i) => {
          const name = speakerName(line.speaker);
          const narrator = line.speaker === "narrator";
          return (
            <li key={i} className={cn("flex items-start gap-4 animate-rise", narrator && "pl-1")}>
              {!narrator && <CharacterGlyph id={line.speaker} size={44} atlasLevel={atlasLevel} />}
              <div className={cn("max-w-2xl", narrator && "border-l-2 border-accent pl-4")}>
                {name && <p className="text-xs font-semibold uppercase tracking-wider text-ivory-mute">{name}</p>}
                <p className={cn(narrator ? "font-display text-xl italic text-ivory" : "text-ivory")}>{line.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex flex-wrap gap-3">
        {!done ? (
          <Button variant="primary" iconRight="arrow-right" onClick={() => setShown((s) => s + 1)}>
            Continue
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              progressActions().markStorySeen(galleryId);
              setCollapsedOverride(true);
            }}
          >
            Close scene
          </Button>
        )}
      </div>
    </section>
  );
}
