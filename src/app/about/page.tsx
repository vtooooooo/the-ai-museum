import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { GALLERIES } from "@/content";
import { ABOUT } from "@/content/about";
import { ASSETS, COURSES, VERIFY_CLAIMS } from "@/content/sources";
import { TIMELINE } from "@/content/timeline";

export const metadata: Metadata = {
  title: "Behind the Museum",
  description: "Why The AI Museum exists, what inspired it, who made it — and where its ideas come from.",
};

function More({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <details className="group border-t hairline" id={id}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-ivory-dim hover:text-ivory [&::-webkit-details-marker]:hidden">
        <span className="font-display text-xl">{title}</span>
        <span aria-hidden="true" className="font-mono text-sm text-ivory-mute transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-6 pb-8 pt-2 text-sm text-ivory-dim">{children}</div>
    </details>
  );
}

const linkClass = "text-ivory underline decoration-brass/50 underline-offset-4 hover:decoration-brass";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6 md:pt-20">
      <h1 className="font-display text-[clamp(2.8rem,7vw,5.2rem)] leading-[0.98] text-ivory">{ABOUT.title}</h1>

      <div className="mt-16 space-y-14 md:mt-20">
        {ABOUT.sections.map((s) => (
          <section key={s.id} aria-labelledby={`about-${s.id}`}>
            <h2 id={`about-${s.id}`} className="eyebrow">{s.title}</h2>
            <p className={s.id === "disclaimer" ? "mt-3 text-lg text-ivory-dim" : "mt-3 font-display text-2xl leading-snug text-ivory sm:text-3xl"}>
              {s.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-20">
        <More id="sources" title="Sources & references">
          <div>
            <h3 className="eyebrow">The Evolution of Intelligence</h3>
            <ul className="mt-3 space-y-2">
              {TIMELINE.milestones.map((m) => (
                <li key={m.id}>
                  <span className="font-mono text-xs text-brass">{m.year}</span>{" "}
                  {m.source.href ? (
                    <a className={linkClass} href={m.source.href} rel="noopener noreferrer" target="_blank">
                      {m.source.label}
                    </a>
                  ) : (
                    m.source.label
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eyebrow">Courses that shaped each gallery</h3>
            <p className="mt-3">
              Concepts are drawn from Anthropic&rsquo;s Forward Deployed Engineer learning pathway ({COURSES.length} courses). All
              explanations, stories, diagrams and simulations are original; no course material is reproduced.
            </p>
            <ul className="mt-3 space-y-1">
              {GALLERIES.map((g) => (
                <li key={g.id}>
                  <Link className={linkClass} href={`/galleries/${g.slug}`}>
                    {String(g.number).padStart(2, "0")} · {g.title}
                  </Link>
                  <span className="text-ivory-mute"> — {g.source}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eyebrow">Product details to check</h3>
            <p className="mt-3">Marked “As taught in the course” in the exhibits. Products change — confirm against current official documentation.</p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {VERIFY_CLAIMS.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eyebrow">Typefaces & artwork</h3>
            <ul className="mt-3 space-y-1">
              {ASSETS.map((a) => (
                <li key={a.name}>
                  <span className="text-ivory">{a.name}</span> — {a.licence}
                  <span className="text-ivory-mute"> · {a.via}</span>
                </li>
              ))}
            </ul>
          </div>
        </More>
        <More id="privacy" title="Privacy & accessibility">
          <p>
            {ABOUT.privacy} You can reset everything from your{" "}
            <Link className={linkClass} href="/passport">
              passport
            </Link>
            .
          </p>
        </More>
      </div>
    </div>
  );
}
