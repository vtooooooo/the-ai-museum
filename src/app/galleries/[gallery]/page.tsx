import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExhibitPath } from "@/components/museum/ExhibitPath";
import { GalleryStamp } from "@/components/museum/GalleryStamp";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { GalleryVisit } from "@/components/museum/GalleryVisit";
import { Motif } from "@/components/museum/Motif";
import { Encounter } from "@/components/museum/Encounter";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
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
  const first = gallery.exhibits[0];

  return (
    <GalleryTheme accent={gallery.accent}>
      <GalleryVisit id={gallery.id} />
      {/* Arrive */}
      <section className="relative overflow-hidden">
        <Motif
          id={gallery.motif}
          className="pointer-events-none absolute -right-32 top-0 h-[36rem] w-[36rem] text-accent opacity-[0.16] sm:-right-16 lg:right-0"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
          <nav aria-label="Location" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ivory-mute">
            <Link href="/map" className="inline-flex items-center gap-1.5 hover:text-ivory">
              <Icon name="arrow-left" size={14} /> Museum map
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={wingPath(wing.id)} className="hover:text-ivory">
              Wing {wing.numeral} · {wing.name}
            </Link>
          </nav>
          <p className="eyebrow mt-20 sm:mt-24">Gallery {String(gallery.number).padStart(2, "0")}</p>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.95] text-ivory">{gallery.title}</h1>
          <p className="mt-6 max-w-2xl font-display text-2xl italic leading-snug text-accent">{gallery.atmosphere}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Encounter */}
        <Encounter setting={gallery.story.setting} lines={gallery.story.lines} atlasLevel={gallery.atlas.level} />

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
          <ButtonLink href={exhibitPath(first)} variant="primary" size="lg" iconRight="arrow-right">
            Enter the first exhibit
          </ButtonLink>
          <p className="max-w-md text-sm text-ivory-mute">{gallery.arrival}</p>
        </div>

        {/* The four rooms */}
        <section aria-labelledby="exhibits-title" className="mt-28">
          <h2 id="exhibits-title" className="eyebrow mb-2">
            Four exhibits · visit in any order
          </h2>
          <ExhibitPath
            exhibits={gallery.exhibits.map((e) => ({ id: e.id, number: e.number, title: e.title, kicker: e.kicker, href: exhibitPath(e) }))}
          />
        </section>

        {/* Stamp + onward */}
        <section aria-label="Gallery progress" className="mt-20 flex flex-wrap items-center justify-between gap-10 border-t hairline pt-10">
          <GalleryStamp gallery={gallery} />
          <p className="max-w-md font-display text-lg italic text-ivory-dim">{gallery.learningOutcome}</p>
        </section>

        <nav aria-label="Other galleries" className="mt-16 grid gap-6 border-t hairline pt-8 sm:grid-cols-2">
          <div>
            {prev && (
              <Link href={galleryPath(prev)} className="group block">
                <span className="eyebrow inline-flex items-center gap-1.5">
                  <Icon name="arrow-left" size={13} /> Gallery {String(prev.number).padStart(2, "0")}
                </span>
                <span className="mt-1 block font-display text-xl text-ivory-dim group-hover:text-ivory">{prev.title}</span>
              </Link>
            )}
          </div>
          {next ? (
            <Link href={galleryPath(next)} className="group block sm:text-right">
              <span className="eyebrow inline-flex items-center gap-1.5 text-accent">
                Gallery {String(next.number).padStart(2, "0")} <Icon name="arrow-right" size={13} />
              </span>
              <span className="mt-1 block font-display text-2xl text-ivory group-hover:text-accent">{next.title}</span>
            </Link>
          ) : (
            <Link href="/passport" className="group block sm:text-right">
              <span className="eyebrow inline-flex items-center gap-1.5 text-accent">
                Journey&rsquo;s end <Icon name="arrow-right" size={13} />
              </span>
              <span className="mt-1 block font-display text-2xl text-ivory group-hover:text-accent">Collect your souvenir</span>
            </Link>
          )}
        </nav>
      </div>
    </GalleryTheme>
  );
}
