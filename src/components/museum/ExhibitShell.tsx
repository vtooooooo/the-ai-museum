"use client";

import Link from "next/link";
import { createElement, useCallback, useEffect, useRef, useState } from "react";
import type { ExhibitMeta } from "@/content/types";
import { getExhibitComponent } from "@/exhibits/registry";
import { progressActions, useHydrated, useProgress } from "@/lib/progress/hooks";
import { completedExhibitCount } from "@/lib/progress/derive";
import { Disclosure } from "@/components/ui/Disclosure";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";
import { ExhibitNav, type NavExhibit } from "./ExhibitNav";

interface LinkTarget {
  title: string;
  href: string;
  label: string;
}

/**
 * The frame around every exhibit, in the order a visitor meets it:
 *   encounter (title + one-sentence task) → interact (the stage, unboxed) → discover (revealed on
 *   completion) → continue (previous / next).
 * Owns completion and reset; the exhibit itself only reports when its criteria are met.
 */
export function ExhibitShell({
  meta,
  galleryNumber,
  galleryTitle,
  galleryHref,
  exhibits,
  previous,
  next,
}: {
  meta: ExhibitMeta;
  galleryNumber: number;
  galleryTitle: string;
  galleryHref: string;
  exhibits: NavExhibit[];
  previous: LinkTarget | null;
  next: LinkTarget;
}) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const record = hydrated ? progress.exhibits[meta.id] : undefined;
  const previouslyCompleted = record?.completedAt !== undefined;
  const [resetKey, setResetKey] = useState(0);
  const [justCompleted, setJustCompleted] = useState(false);
  const [revealEarly, setRevealEarly] = useState(false);
  const discoveryRef = useRef<HTMLElement>(null);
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
    <article className="mx-auto max-w-7xl px-4 pb-6 pt-6 sm:px-6" aria-labelledby="exhibit-title">
      <ExhibitNav galleryNumber={galleryNumber} galleryTitle={galleryTitle} galleryHref={galleryHref} exhibits={exhibits} currentId={meta.id} />

      {/* Encounter */}
      <header className="mt-12 max-w-3xl sm:mt-16">
        <p className="eyebrow">Exhibit {String(meta.number).padStart(2, "0")}</p>
        <h1 id="exhibit-title" className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02] text-ivory">
          {meta.title}
        </h1>
        <p className="mt-3 font-display text-xl italic text-accent">{meta.kicker}</p>
        <p className="mt-6 text-lg text-ivory-dim">{meta.objective}</p>
      </header>

      {/* Interact */}
      <section aria-label="Interactive exhibit" className="spotlight relative mt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-4">
          <SimLabel kind="simulation" />
          <div className="flex items-center gap-4 text-xs">
            {hydrated && previouslyCompleted && !justCompleted && (
              <span className="inline-flex items-center gap-1.5 text-ok">
                <Icon name="check" size={14} /> Completed before — replaying
              </span>
            )}
            <button
              type="button"
              onClick={reset}
              aria-label="Reset this exhibit and start again"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-ivory-mute hover:text-ivory"
            >
              <Icon name="reset" size={14} /> Reset
            </button>
          </div>
        </div>
        {Stage ? (
          createElement(Stage, { key: resetKey, onComplete, previouslyCompleted })
        ) : (
          <Feedback tone="warn" title="This exhibit is being installed.">
            It isn&rsquo;t available in this build.
          </Feedback>
        )}
        {justCompleted && (
          <div className="mt-10 animate-rise">
            <Feedback tone="ok" title="Exhibit complete">
              {galleryDone >= 4
                ? "That was the gallery's fourth exhibit — its passport stamp is yours."
                : `${galleryDone} of 4 exhibits complete in ${galleryTitle}.`}{" "}
              <button
                type="button"
                className="underline underline-offset-4 hover:text-ivory"
                onClick={() => discoveryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                See what you discovered
              </button>
            </Feedback>
          </div>
        )}
      </section>

      {/* Discover */}
      <section ref={discoveryRef} aria-labelledby="revelation-title" className="mt-20 scroll-mt-24 border-t hairline pt-10">
        {unlocked ? (
          <div className="grid animate-rise gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <p className="eyebrow text-accent">What you discovered</p>
              <h2 id="revelation-title" className="mt-3 font-display text-3xl leading-tight text-ivory sm:text-4xl">
                {meta.revelation.title}
              </h2>
              <div className="prose-museum mt-5 max-w-[66ch] text-ivory-dim">
                {meta.revelation.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {meta.deeper.length > 0 && (
                <Disclosure className="mt-10 max-w-[66ch]" summary={<span className="font-medium">Go deeper · the technical terms</span>}>
                  <dl className="grid gap-5 sm:grid-cols-2">
                    {meta.deeper.map((t) => (
                      <div key={t.term}>
                        <dt className="font-mono text-sm text-accent">{t.term}</dt>
                        <dd className="mt-1 text-sm text-ivory-dim">{t.definition}</dd>
                      </div>
                    ))}
                  </dl>
                  {meta.verify && meta.verify.length > 0 && (
                    <div className="mt-6">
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
            <aside aria-label="Takeaway and reflection" className="space-y-8 lg:pt-10">
              <blockquote className="border-l-2 border-accent pl-5 font-display text-2xl leading-snug text-ivory">{meta.takeaway}</blockquote>
              <div>
                <p className="eyebrow">A question to carry</p>
                <p className="mt-2 italic text-ivory-dim">{meta.reflection}</p>
              </div>
            </aside>
          </div>
        ) : (
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="revelation-title" className="font-display text-2xl text-ivory-dim">
              What it means is revealed when you finish.
            </h2>
            <button
              type="button"
              onClick={() => setRevealEarly(true)}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-mute underline-offset-4 hover:text-ivory hover:underline"
            >
              <Icon name="unlock" size={15} /> Show the explanation now
            </button>
          </div>
        )}
      </section>

      {/* Continue */}
      <nav aria-label="Continue" className="mt-20 grid gap-6 border-t hairline pt-8 sm:grid-cols-2">
        <div>
          {previous ? (
            <Link href={previous.href} className="group block">
              <span className="eyebrow inline-flex items-center gap-1.5">
                <Icon name="arrow-left" size={13} /> {previous.label}
              </span>
              <span className="mt-1 block font-display text-xl text-ivory-dim group-hover:text-ivory">{previous.title}</span>
            </Link>
          ) : (
            <Link href={galleryHref} className="group block">
              <span className="eyebrow inline-flex items-center gap-1.5">
                <Icon name="arrow-left" size={13} /> Gallery entrance
              </span>
              <span className="mt-1 block font-display text-xl text-ivory-dim group-hover:text-ivory">{galleryTitle}</span>
            </Link>
          )}
        </div>
        <Link href={next.href} className="group block sm:text-right">
          <span className="eyebrow inline-flex items-center gap-1.5 text-accent">
            {next.label} <Icon name="arrow-right" size={13} />
          </span>
          <span className="mt-1 block font-display text-2xl text-ivory group-hover:text-accent">{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
