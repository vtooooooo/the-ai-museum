"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Exhibit, ExhibitId } from "@/content/types";
import { UI } from "@/content/ui";
import { cn } from "@/lib/cn";
import { progressActions, useHydrated, useProgress } from "@/lib/progress/hooks";
import { Activity } from "@/components/activity/Activity";
import { ButtonLink } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { Icon } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";

export interface Sibling {
  id: ExhibitId;
  number: number;
  title: string;
  href: string;
}

/** Turns "*term*" into an accented phrase. */
function Learn({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <p className="max-w-3xl font-display text-2xl leading-snug text-ivory sm:text-3xl">
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? (
          <em key={i} className="not-italic text-accent">
            {p.slice(1, -1)}
          </em>
        ) : (
          p
        ),
      )}
    </p>
  );
}

/**
 * Understand → Experience → Learn → Next.
 * Title (and one line if needed), one activity, then the takeaway and a single Next button.
 */
export function ExhibitView({
  exhibit,
  gallery,
  siblings,
  next,
}: {
  exhibit: Exhibit;
  gallery: { title: string; time: string; href: string };
  siblings: Sibling[];
  next: { href: string; label: string };
}) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);
  const learnRef = useRef<HTMLElement>(null);
  const before = hydrated && progress.exhibits[exhibit.id]?.completedAt !== undefined;

  useEffect(() => {
    progressActions().visitExhibit(exhibit.id);
  }, [exhibit.id]);

  useEffect(() => {
    if (done) learnRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [done, reduce]);

  return (
    <article className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6" aria-labelledby="exhibit-title">
      <nav aria-label="Exhibits in this gallery" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <Link href={gallery.href} className="group inline-flex min-h-11 items-center gap-2 text-ivory-dim hover:text-ivory">
          <Icon name="arrow-left" size={15} className="transition-transform group-hover:-translate-x-0.5" />
          <span>
            <span className="font-mono text-xs text-accent">{gallery.time}</span> {gallery.title}
          </span>
        </Link>
        <div className="flex items-center gap-5">
          <ol className="flex items-center gap-1" aria-label={`Exhibit ${exhibit.number} ${UI.of} 4`}>
            {siblings.map((s) => {
              const complete = hydrated && progress.exhibits[s.id]?.completedAt !== undefined;
              const current = s.id === exhibit.id;
              return (
                <li key={s.id}>
                  <Link
                    href={s.href}
                    aria-current={current ? "page" : undefined}
                    aria-label={`Exhibit ${s.number}: ${s.title}${complete ? ". Done" : ""}`}
                    data-exhibit-step={s.id}
                    data-done={complete}
                    className="flex h-11 w-7 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "block rounded-full transition-all",
                        current ? "h-2.5 w-2.5 bg-accent" : complete ? "h-2 w-2 bg-accent/60" : "h-2 w-2 bg-ivory/20",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ol>
          <span className="font-mono text-xs text-ivory-mute" aria-hidden="true">
            {exhibit.number} {UI.of} 4
          </span>
          <Link href="/map" className="inline-flex min-h-11 items-center gap-1.5 text-ivory-dim hover:text-ivory" aria-label={UI.map}>
            <Icon name="map" size={16} />
          </Link>
        </div>
      </nav>

      {/* Understand */}
      <header className="mt-14 sm:mt-20">
        <h1 id="exhibit-title" className="font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.02] text-ivory">
          {exhibit.title}
        </h1>
        {exhibit.prompt && <p className="mt-4 max-w-2xl text-lg text-ivory-dim">{exhibit.prompt}</p>}
        {exhibit.aiText && <SimLabel className="mt-4" />}
      </header>

      {/* Experience */}
      <section aria-label="Activity" className="mt-12">
        <Activity
          key={round}
          activity={exhibit.activity}
          onDone={() => {
            progressActions().completeExhibit(exhibit.id);
            setDone(true);
          }}
        />
      </section>

      {/* Learn + Next */}
      {done ? (
        <section ref={learnRef} aria-label="What you learned" className="mt-16 scroll-mt-24 animate-rise border-t hairline pt-10" data-learn>
          <Learn text={exhibit.learn} />
          {exhibit.deeper && (
            <Disclosure summary={UI.goDeeper} className="mt-10 max-w-3xl">
              <div className="space-y-3 text-ivory-dim">
                {exhibit.deeper.map((d) => (
                  <p key={d}>{d}</p>
                ))}
                {exhibit.courseDetail && <SimLabel kind="course" compact className="pt-1" />}
              </div>
            </Disclosure>
          )}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href={next.href} variant="primary" size="lg" iconRight="arrow-right" data-next>
              {next.label}
            </ButtonLink>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setRound((r) => r + 1);
                window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
              }}
              className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-ivory-mute hover:text-ivory"
            >
              <Icon name="reset" size={15} /> {UI.tryAgain}
            </button>
          </div>
        </section>
      ) : (
        before && (
          <div className="mt-16">
            <Link href={next.href} className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-mute hover:text-ivory">
              {next.label} <Icon name="arrow-right" size={14} />
            </Link>
          </div>
        )
      )}
    </article>
  );
}
