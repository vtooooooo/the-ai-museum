import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/chrome/Breadcrumbs";
import { AtlasOrb } from "@/components/museum/AtlasOrb";
import { ExhibitPath } from "@/components/museum/ExhibitPath";
import { GalleryStamp } from "@/components/museum/GalleryStamp";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { GalleryVisit } from "@/components/museum/GalleryVisit";
import { Motif } from "@/components/museum/Motif";
import { StoryScene } from "@/components/museum/StoryScene";
import { ButtonLink } from "@/components/ui/Button";
import { exhibitPath, GALLERIES, galleryPath, getGalleryBySlug, getWing, nextGallery, previousGallery, wingPath } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERIES.map((g) => ({ gallery: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ gallery: string }> }): Promise<Metadata> {
  const g = getGalleryBySlug((await params).gallery);
  if (!g) return {};
  return { title: g.title, description: `${g.arrival} ${g.atmosphere}` };
}

export default async function GalleryPage({ params }: { params: Promise<{ gallery: string }> }) {
  const gallery = getGalleryBySlug((await params).gallery);
  if (!gallery) notFound();
  const wing = getWing(gallery.wingId);
  const next = nextGallery(gallery);
  const prev = previousGallery(gallery);

  return (
    <GalleryTheme accent={gallery.accent}>
      <GalleryVisit id={gallery.id} />
      {/* Arrival */}
      <section className="relative overflow-hidden">
        <Motif
          id={gallery.motif}
          className="pointer-events-none absolute -right-24 -top-10 h-[34rem] w-[34rem] text-accent opacity-[0.22] sm:-right-10 lg:right-10"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pt-10">
          <Breadcrumbs
            items={[
              { href: "/map", label: "Map" },
              { href: wingPath(wing.id), label: `Wing ${wing.numeral} · ${wing.name}` },
              { label: gallery.title },
            ]}
          />
          <p className="eyebrow mt-12">Gallery {String(gallery.number).padStart(2, "0")} · {gallery.source}</p>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.98] text-ivory">
            {gallery.title}
          </h1>
          <p className="mt-5 max-w-2xl font-display text-xl italic text-accent">{gallery.atmosphere}</p>
          <p className="mt-6 max-w-2xl text-lg text-ivory-dim">{gallery.arrival}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ButtonLink href={exhibitPath(gallery.exhibits[0])} variant="primary" size="lg" iconRight="arrow-right">
              Begin with exhibit 01
            </ButtonLink>
            <a href="#exhibits" className="text-sm text-ivory-dim underline-offset-4 hover:text-ivory hover:underline">
              See all four exhibits
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
        {/* Story */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <StoryScene galleryId={gallery.id} setting={gallery.story.setting} lines={gallery.story.lines} atlasLevel={gallery.atlas.level} />
          <aside className="flex items-start gap-4 rounded-[14px] border hairline bg-ink-900/60 p-5 lg:flex-col">
            <AtlasOrb level={gallery.atlas.level} size={84} />
            <div>
              <p className="eyebrow">Atlas · level {gallery.atlas.level} of 10</p>
              <p className="mt-2 text-sm text-ivory-dim">{gallery.atlas.capability}</p>
              <p className="mt-2 text-xs text-ivory-mute">Atlas is a fictional AI companion — not conscious, not human, not always right.</p>
            </div>
          </aside>
        </div>

        {/* Exhibits */}
        <section id="exhibits" aria-labelledby="exhibits-title" className="scroll-mt-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Discovery · Interaction · Revelation</p>
              <h2 id="exhibits-title" className="mt-2 font-display text-3xl text-ivory sm:text-4xl">
                Four exhibits
              </h2>
            </div>
            <p className="max-w-md text-sm text-ivory-mute">Walk them in order or jump to any one. Each takes a few minutes.</p>
          </div>
          <ExhibitPath
            exhibits={gallery.exhibits.map((e) => ({
              id: e.id,
              number: e.number,
              title: e.title,
              kicker: e.kicker,
              mechanic: e.mechanic,
              href: exhibitPath(e),
            }))}
          />
        </section>

        {/* Reflection + souvenir */}
        <section aria-labelledby="reflect-title" className="grid gap-8 rounded-[16px] border hairline bg-ink-900/60 p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">What this gallery teaches</p>
            <h2 id="reflect-title" className="mt-2 font-display text-2xl leading-snug text-ivory sm:text-3xl">
              {gallery.learningOutcome}
            </h2>
            <p className="mt-6 eyebrow">Reflection</p>
            <p className="mt-2 text-ivory-dim">{gallery.reflection}</p>
          </div>
          <div className="flex items-center lg:justify-end">
            <GalleryStamp gallery={gallery} />
          </div>
        </section>

        {/* Exploration */}
        <nav aria-label="Continue exploring" className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <p className="max-w-2xl font-display text-xl italic text-ivory-dim">{gallery.onward}</p>
          <div className="flex flex-wrap gap-3">
            {prev && (
              <ButtonLink href={galleryPath(prev)} variant="ghost" icon="arrow-left">
                {prev.title}
              </ButtonLink>
            )}
            {next ? (
              <ButtonLink href={galleryPath(next)} variant="primary" iconRight="arrow-right">
                Next: {next.title}
              </ButtonLink>
            ) : (
              <ButtonLink href="/passport" variant="primary" iconRight="arrow-right">
                Collect your souvenir
              </ButtonLink>
            )}
          </div>
        </nav>
        <p className="text-sm text-ivory-mute">
          Prefer to wander? <Link className="underline underline-offset-4 hover:text-ivory" href="/map">Open the museum map</Link>.
        </p>
      </div>
    </GalleryTheme>
  );
}
