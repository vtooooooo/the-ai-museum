import type { Metadata } from "next";
import Link from "next/link";
import { ASSETS, COURSES, VERIFY_CLAIMS } from "@/content/sources";
import { SITE } from "@/content/site";
import { GALLERIES } from "@/content";

export const metadata: Metadata = {
  title: "About & attribution",
  description: "Why The AI Museum exists, what inspired it, how it uses fiction and simulation, and where its ideas come from.",
};

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t hairline py-10 md:grid-cols-[16rem_minmax(0,1fr)]">
      <h2 id={id} className="font-display text-2xl text-ivory">{title}</h2>
      <div className="prose-museum max-w-[68ch] text-ivory-dim">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const creator = SITE.creator.url ? (
    <a className="text-brass underline underline-offset-4" href={SITE.creator.url}>{SITE.creator.name}</a>
  ) : (
    <span className="text-ivory">{SITE.creator.name}</span>
  );
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <p className="eyebrow">About the museum</p>
      <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] text-ivory">
        A museum for understanding AI — by doing, not reading.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-ivory-dim">{SITE.description}</p>

      <div className="mt-12">
        <Section id="purpose" title="Purpose">
          <p>
            The AI Museum turns complex ideas — how language models predict, why they hallucinate, how agents use tools, how organisations adopt AI responsibly — into experiences anyone can understand. No programming, AI or business background is assumed. Technical terms appear only after you&rsquo;ve experienced the idea they name.
          </p>
          <p>It is free, needs no account or installation, and works entirely in your browser.</p>
        </Section>

        <Section id="inspiration" title="Inspiration">
          <p>The concepts are drawn from the creator&rsquo;s own learning on Anthropic&rsquo;s Forward Deployed Engineer learning pathway — roughly nine and a half hours across ten courses:</p>
          <ol className="mt-3 grid list-decimal gap-1 pl-5 sm:grid-cols-2">
            {COURSES.map((c) => <li key={c}>{c}</li>)}
          </ol>
          <p>
            Each gallery draws on one course (shown on the gallery page). The museum does not reproduce course pages, screenshots, illustrations, assessments or extended course text: every explanation, story, diagram and simulation here is original.
          </p>
        </Section>

        <Section id="independence" title="Independence">
          <p>
            This is an independent educational project. It is <strong className="text-ivory">not affiliated with, endorsed, accredited or certified by Anthropic</strong>. Product names such as Claude and Claude Code are used only to describe what the courses teach. The museum&rsquo;s name, mark, colours and typography are its own.
          </p>
          <p>The souvenir you can download is a keepsake of visiting this museum. It is not a qualification, certificate or credential of any kind.</p>
        </Section>

        <Section id="fiction" title="Fiction & simulation">
          <p>
            Nova Industries, Maya, Alex, Sarah, Kestrel Alloys and every other company, person, record and number in the museum are fictional. Atlas is a fictional AI companion: useful, fallible, and never presented as conscious or human.
          </p>
          <p>
            Nothing in the museum talks to a live AI model. Every AI-like response is prewritten and marked <em>Educational simulation</em>. Probabilities, token counts, usage units, costs, curves and ROI figures are illustrative: they follow simple, consistent rules designed to teach a concept, not measurements of any real system.
          </p>
        </Section>

        <Section id="verify" title="Product details">
          <p>
            Some exhibits mention specific product features as taught in the courses. Products change, so these are labelled <em>As taught in the course</em> and should be checked against current official documentation before you rely on them:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {VERIFY_CLAIMS.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </Section>

        <Section id="privacy" title="Privacy">
          <p>
            Your progress and optional name are saved in your browser&rsquo;s local storage and never leave your device. There are no analytics, cookies, accounts or trackers. You can reset everything from your <Link className="text-brass underline underline-offset-4" href="/passport">passport</Link>.
          </p>
        </Section>

        <Section id="accessibility" title="Accessibility">
          <p>
            The museum aims for WCAG 2.2 AA: every interaction works with a keyboard and touch, drag-and-drop always has a click alternative, feedback is announced to screen readers and never relies on colour alone, and animation respects your reduced-motion setting.
          </p>
        </Section>

        <Section id="credits" title="Credits">
          <p>Created by {creator}. Design, writing, illustration and engineering are original to this project.</p>
          <table className="mt-4 w-full text-left text-sm">
            <caption className="sr-only">Third-party assets</caption>
            <thead className="text-ivory-mute">
              <tr><th className="py-1 pr-4 font-normal">Asset</th><th className="py-1 pr-4 font-normal">Use</th><th className="py-1 font-normal">Licence</th></tr>
            </thead>
            <tbody>
              {ASSETS.map((a) => (
                <tr key={a.name} className="border-t border-line/60">
                  <td className="py-2 pr-4 text-ivory">{a.name}</td>
                  <td className="py-2 pr-4">{a.use}</td>
                  <td className="py-2">{a.licence} <span className="text-ivory-mute">· {a.via}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section id="galleries" title="The collection">
          <ul className="space-y-1 text-sm">
            {GALLERIES.map((g) => (
              <li key={g.id}>
                <Link className="text-ivory underline decoration-brass/50 underline-offset-4 hover:decoration-brass" href={`/galleries/${g.slug}`}>{String(g.number).padStart(2, "0")} · {g.title}</Link>
                <span className="text-ivory-mute"> — from {g.source}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
