import { Archway, EntranceActions } from "@/components/entrance/EntranceDoor";
import { EvolutionTimeline } from "@/components/home/EvolutionTimeline";
import { ButtonLink } from "@/components/ui/Button";
import { buildCatalog } from "@/content/catalog";
import { SITE } from "@/content/site";
import { TIMELINE } from "@/content/timeline";

export default function Entrance() {
  const catalog = buildCatalog();
  const first = catalog.galleries[0]!;
  return (
    <>
      {/* 1 · Entrance */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,color-mix(in_oklab,var(--color-brass)_12%,transparent),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:pt-16 lg:min-h-[calc(100dvh-4rem)]">
          <div className="animate-rise">
            <p className="eyebrow">An interactive exhibition · Free · No sign-up</p>
            <h1 className="mt-5 font-display text-[clamp(3.2rem,9vw,7.5rem)] leading-[0.92] tracking-tight text-ivory">
              The AI
              <br />
              Museum
            </h1>
            <p className="mt-6 font-display text-2xl italic text-brass sm:text-3xl">{SITE.tagline}</p>
            <p className="mt-6 max-w-xl text-lg text-ivory-dim">{SITE.welcome}</p>
            <EntranceActions catalog={catalog} />
          </div>
          <Archway />
        </div>
      </section>

      {/* 2 · The Evolution of Intelligence */}
      <section aria-labelledby="evolution-title" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 md:pt-28">
        <header className="mx-auto max-w-4xl text-center">
          <h2 id="evolution-title" className="font-display text-4xl leading-tight text-ivory sm:text-6xl">
            {TIMELINE.title}
          </h2>
          <p className="mt-5 font-display text-xl italic text-ivory-dim sm:text-2xl">{TIMELINE.subtitle}</p>
        </header>
        <div className="mt-16 md:mt-20">
          <EvolutionTimeline milestones={TIMELINE.milestones} />
        </div>
      </section>

      {/* 3 · Begin your journey */}
      <section aria-labelledby="begin-title" className="mx-auto max-w-3xl px-4 pb-8 pt-28 text-center sm:px-6 md:pt-36">
        <p className="font-display text-3xl italic text-brass sm:text-4xl">{TIMELINE.closing}</p>
        <h2 id="begin-title" className="eyebrow mt-10">Begin your journey</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href={first.href} variant="primary" size="lg" iconRight="arrow-right">
            Start your day · {first.time}
          </ButtonLink>
          <ButtonLink href="/map" variant="ghost" size="lg" icon="map">
            Choose your own path
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
