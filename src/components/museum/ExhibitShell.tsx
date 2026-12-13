"use client";

import Link from "next/link";
import { createElement, useCallback, useEffect, useRef, useState } from "react";
import type { ExhibitMeta } from "@/content/types";
import { getExhibitComponent } from "@/exhibits/registry";
import { cn } from "@/lib/cn";
import { progressActions, useHydrated, useProgress } from "@/lib/progress/hooks";
import { completedExhibitCount } from "@/lib/progress/derive";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";

interface LinkTarget {
  title: string;
  href: string;
}

/**
 * The frame around every exhibit: objective → stage → consequence → revelation → deeper → reflection → next.
 * Owns completion and reset; the exhibit itself only reports when its criteria are met.
 */
export function ExhibitShell({
  meta,
  galleryTitle,
  galleryHref,
  nextExhibit,
  nextGallery,
}: {
  meta: ExhibitMeta;
  galleryTitle: string;
  galleryHref: string;
  nextExhibit: LinkTarget | null;
  nextGallery: LinkTarget | null;
}) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const record = hydrated ? progress.exhibits[meta.id] : undefined;
  const previouslyCompleted = record?.completedAt !== undefined;
  const [resetKey, setResetKey] = useState(0);
  const [justCompleted, setJustCompleted] = useState(false);
  const [revealEarly, setRevealEarly] = useState(false);
  const revelationRef = useRef<HTMLElement>(null);
  const galleryDone = hydrated ? completedExhibitCount(progress, meta.galleryId) : 0;

  useEffect(() => {
    progressActions().visitExhibit(meta.id);
  }, [meta.id]);

  const onComplete = useCallback(() => {
    progressActions().completeExhibit(meta.id);
    setJustCompleted(true);
  }, [meta.id]);

  const Stage = getExhibitComponent(meta.id);
  const unlocked = justCompleted || previouslyCompleted || revealEarly;

  function reset() {
    setResetKey((k) => k + 1);
    setJustCompleted(false);
  }

  return (
    <article className="mx-auto max-w-7xl px-4 pb-10 sm:px-6" aria-labelledby="exhibit-title">
      {/* Objective */}
      <header className="grid gap-6 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end">
        <div>
          <p className="eyebrow">
            Exhibit {meta.number} of 4 · {meta.mechanic}
          </p>
          <h1 id="exhibit-title" className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.05] text-ivory">
            {meta.title}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ivory-dim">{meta.kicker}</p>
        </div>
        <div className="rounded-[12px] border border-accent/40 bg-accent-soft p-5">
          <p className="eyebrow text-accent">Your task</p>
          <p className="mt-2 text-ivory">{meta.objective}</p>
          <p className="mt-3 flex items-start gap-2 text-xs text-ivory-mute">
            <Icon name="flag" size={14} className="mt-0.5 shrink-0" />
            <span>
              <span className="sr-only">Completion criteria: </span>
              {meta.completionCriteria}
            </span>
          </p>
        </div>
      </header>

      {/* Stage */}
      <section aria-label="Interactive exhibit" className="spotlight mt-8 rounded-[16px] border hairline">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline px-4 py-3 sm:px-6">
          <SimLabel kind="simulation" />
          <div className="flex items-center gap-2">
            {hydrated && previouslyCompleted && !justCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs text-ok">
                <Icon name="check" size={14} /> Completed before — replaying
              </span>
            )}
            <Button size="sm" variant="ghost" icon="reset" onClick={reset} aria-label="Reset this exhibit and start again">
              Reset
            </Button>
          </div>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">
          {Stage ? (
            createElement(Stage, { key: resetKey, onComplete, previouslyCompleted })
          ) : (
            <Feedback tone="warn" title="This exhibit is being installed.">
              It isn&rsquo;t available in this build.
            </Feedback>
          )}
        </div>
        {justCompleted && (
          <div className="border-t hairline px-4 py-4 sm:px-6">
            <Feedback tone="ok" title="Exhibit complete">
              {galleryDone >= 4
                ? "That was the gallery's fourth exhibit — its passport stamp is yours."
                : `${galleryDone} of 4 exhibits complete in ${galleryTitle}.`}{" "}
              <button
                type="button"
                className="underline underline-offset-4 hover:text-ivory"
                onClick={() => revelationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                Read what you just experienced
              </button>
            </Feedback>
          </div>
        )}
      </section>

      {/* Revelation, deeper, reflection */}
      <section
        ref={revelationRef}
        aria-labelledby="revelation-title"
        className="mt-10 grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
      >
        <div>
          <p className="eyebrow">Revelation</p>
          {unlocked ? (
            <div className="animate-rise">
              <h2 id="revelation-title" className="mt-2 font-display text-3xl text-ivory">
                {meta.revelation.title}
              </h2>
              <div className="prose-museum mt-4 max-w-[68ch] text-ivory-dim">
                {meta.revelation.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {meta.deeper.length > 0 && (
                <Disclosure className="mt-6" summary={<span className="font-medium">Deeper understanding · the technical terms</span>}>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    {meta.deeper.map((t) => (
                      <div key={t.term}>
                        <dt className="font-mono text-sm text-accent">{t.term}</dt>
                        <dd className="mt-1 text-sm text-ivory-dim">{t.definition}</dd>
                      </div>
                    ))}
                  </dl>
                  {meta.verify && meta.verify.length > 0 && (
                    <div className="mt-5">
                      <SimLabel kind="course" />
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ivory-mute">
                        {meta.verify.map((v) => (
                          <li key={v}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Disclosure>
              )}
            </div>
          ) : (
            <div className="mt-2 rounded-[12px] border border-dashed border-line p-6">
              <h2 id="revelation-title" className="font-display text-2xl text-ivory-dim">
                Experience first, explanation second
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ivory-mute">
                The explanation unlocks when you complete the exhibit. Prefer to read it now? That&rsquo;s fine too.
              </p>
              <Button className="mt-4" size="sm" variant="ghost" icon="unlock" onClick={() => setRevealEarly(true)}>
                Show the explanation now
              </Button>
            </div>
          )}
        </div>
        <aside className="space-y-5">
          <div className={cn("rounded-[12px] border hairline bg-ink-900/70 p-5", !unlocked && "opacity-70")}>
            <p className="eyebrow">Takeaway</p>
            <p className="mt-2 font-display text-xl leading-snug text-ivory">{unlocked ? meta.takeaway : "Unlocks with the revelation."}</p>
          </div>
          <div className="rounded-[12px] border hairline bg-ink-900/70 p-5">
            <p className="eyebrow">Reflection</p>
            <p className="mt-2 text-ivory-dim">{meta.reflection}</p>
          </div>
        </aside>
      </section>

      {/* Exploration */}
      <nav aria-label="Next steps" className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6">
        <ButtonLink href={galleryHref} variant="ghost" icon="arrow-left">
          {galleryTitle}
        </ButtonLink>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/map" variant="quiet" icon="map">
            Museum map
          </ButtonLink>
          {nextExhibit ? (
            <ButtonLink href={nextExhibit.href} variant="primary" iconRight="arrow-right">
              Next: {nextExhibit.title}
            </ButtonLink>
          ) : nextGallery ? (
            <ButtonLink href={nextGallery.href} variant="primary" iconRight="arrow-right">
              Next gallery: {nextGallery.title}
            </ButtonLink>
          ) : (
            <ButtonLink href="/passport" variant="primary" iconRight="arrow-right">
              Your passport
            </ButtonLink>
          )}
        </div>
      </nav>
      <p className="mt-4 text-xs text-ivory-mute">
        <Link href={galleryHref} className="hover:text-ivory">Return to the gallery</Link> to see your stamp progress.
      </p>
    </article>
  );
}
