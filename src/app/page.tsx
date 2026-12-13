import Link from "next/link";
import { CharacterGlyph } from "@/components/museum/CharacterGlyph";
import { Archway, EntranceActions } from "@/components/entrance/EntranceDoor";
import { Motif } from "@/components/museum/Motif";
import { CHARACTERS } from "@/content/characters";
import { buildCatalog } from "@/content/catalog";
import { GALLERY_BY_ID, WINGS } from "@/content";
import { SITE } from "@/content/site";

export default function Entrance() {
  const catalog = buildCatalog();
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,rgba(203,170,111,0.12),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:pt-16 lg:min-h-[calc(100dvh-4rem)]">
          <div className="animate-rise">
            <p className="eyebrow">An independent interactive exhibition · Free · No sign-up</p>
            <h1 className="mt-5 font-display text-[clamp(3.2rem,9vw,7.5rem)] leading-[0.92] tracking-tight text-ivory">
              The AI
              <br />
              Museum
            </h1>
            <p className="mt-6 font-display text-2xl italic text-brass sm:text-3xl">{SITE.tagline}</p>
            <p className="mt-6 max-w-xl text-lg text-ivory-dim">
              Ten galleries. Forty hands-on exhibits. Follow a manufacturing company through its AI transformation —
              and understand how AI really works by doing, not reading.
            </p>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.28em] text-ivory-mute">
              {SITE.philosophy.join(" · ")}
            </p>
            <EntranceActions catalog={catalog} />
          </div>
          <Archway />
        </div>
      </section>

      {/* Five wings */}
      <section aria-labelledby="wings-title" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t hairline pt-12">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 id="wings-title" className="mt-2 font-display text-4xl text-ivory sm:text-5xl">Five wings, one journey</h2>
          </div>
          <Link href="/map" className="text-sm text-ivory-dim underline-offset-4 hover:text-ivory hover:underline">
            Open the full map →
          </Link>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WINGS.map((w) => (
            <li key={w.id}>
              <Link
                href={`/wings/${w.id}`}
                className="group relative flex h-full min-h-[22rem] flex-col overflow-hidden rounded-t-[999px] border px-6 pb-6 pt-24 transition-colors hover:bg-ink-900"
                style={{ borderColor: `${w.accent}55` }}
              >
                <Motif
                  id={GALLERY_BY_ID[w.galleries[0]].motif}
                  className="pointer-events-none absolute left-1/2 top-6 h-28 w-28 -translate-x-1/2 opacity-40 transition-opacity group-hover:opacity-80"
                />
                <span className="font-display text-5xl" style={{ color: w.accent }}>{w.numeral}</span>
                <span className="mt-2 font-display text-2xl text-ivory">{w.name}</span>
                <span className="mt-2 text-sm text-ivory-dim">{w.theme}</span>
                <span className="mt-auto pt-6 text-xs text-ivory-mute">
                  {w.galleries.map((g) => GALLERY_BY_ID[g].title).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-title" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <h2 id="how-title" className="sr-only">How the museum works</h2>
        <ol className="grid gap-10 md:grid-cols-3">
          {[
            ["Experience first", "Every exhibit asks you to do something — predict, inspect, configure, decide — before it explains anything."],
            ["Wander freely", "Follow the recommended route from Gallery 01, or open the map and start anywhere. Nothing is locked."],
            ["Collect your stamps", "Finish a gallery's four exhibits to earn its passport stamp. Progress stays on this device."],
          ].map(([t, d], i) => (
            <li key={t} className="border-l border-brass/40 pl-6">
              <span className="font-mono text-sm text-brass">0{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl text-ivory">{t}</h3>
              <p className="mt-2 text-ivory-dim">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Cast */}
      <section aria-labelledby="cast-title" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <div className="rounded-[16px] border hairline bg-ink-900/60 p-6 sm:p-10">
          <p className="eyebrow">The story</p>
          <h2 id="cast-title" className="mt-2 max-w-3xl font-display text-3xl leading-tight text-ivory sm:text-4xl">
            Nova Industries builds conveyor machinery. It is about to meet AI. You&rsquo;re invited to help.
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {Object.values(CHARACTERS).map((c) => (
              <li key={c.id} className="flex gap-4">
                <CharacterGlyph id={c.id} size={56} atlasLevel={3} />
                <div>
                  <p className="font-display text-xl text-ivory">{c.name}</p>
                  <p className="text-xs uppercase tracking-wider text-ivory-mute">{c.role}</p>
                  <p className="mt-2 text-sm text-ivory-dim">{c.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-ivory-mute">
            All characters, companies and data are fictional. AI responses in the museum are prewritten educational simulations.
          </p>
        </div>
      </section>
    </>
  );
}
