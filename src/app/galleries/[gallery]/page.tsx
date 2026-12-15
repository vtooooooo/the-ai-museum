import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryStart } from "@/components/exhibit/GalleryParts";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { GalleryVisit } from "@/components/museum/GalleryVisit";
import { Motif } from "@/components/museum/Motif";
import { Icon } from "@/components/ui/Icon";
import { badgePath, exhibitPath, GALLERIES, getGalleryBySlug } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERIES.map((g) => ({ gallery: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ gallery: string }> }): Promise<Metadata> {
  const g = getGalleryBySlug((await params).gallery);
  if (!g) return {};
  return { title: `${g.time} · ${g.title}`, description: g.scene };
}

export default async function GalleryPage({ params }: { params: Promise<{ gallery: string }> }) {
  const gallery = getGalleryBySlug((await params).gallery);
  if (!gallery) notFound();
  return (
    <GalleryTheme accent={gallery.accent}>
      <GalleryVisit id={gallery.id} />
      <section className="relative overflow-hidden">
        <Motif
          id={gallery.motif}
          className="pointer-events-none absolute -right-24 top-10 hidden h-[30rem] w-[30rem] text-accent opacity-[0.12] md:block"
        />
        <div className="relative mx-auto max-w-5xl px-4 pb-6 pt-6 sm:px-6">
          <Link href="/map" className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-dim hover:text-ivory">
            <Icon name="arrow-left" size={15} /> Map
          </Link>
          <p className="mt-14 font-mono text-sm tracking-[0.2em] text-accent sm:mt-20">{gallery.time}</p>
          <h1 className="mt-3 font-display text-[clamp(3rem,9vw,6.5rem)] leading-[0.95] tracking-tight text-ivory">{gallery.title}</h1>
          <p className="mt-6 max-w-xl text-xl text-ivory-dim">{gallery.scene}</p>
          <p className="mt-3 max-w-xl text-lg text-accent" data-goal>
            {gallery.goal}
          </p>
          <GalleryStart
            gallery={gallery.id}
            badgeHref={badgePath(gallery)}
            rooms={gallery.exhibits.map((e) => ({ id: e.id, number: e.number, title: e.title, href: exhibitPath(e) }))}
          />
        </div>
      </section>
    </GalleryTheme>
  );
}
