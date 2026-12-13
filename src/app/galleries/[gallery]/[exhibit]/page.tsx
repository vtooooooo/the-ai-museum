import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExhibitShell } from "@/components/museum/ExhibitShell";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import {
  exhibitPath,
  GALLERIES,
  galleryPath,
  getExhibitBySlug,
  getGalleryBySlug,
  nextExhibit,
  nextGallery,
} from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERIES.flatMap((g) => g.exhibits.map((e) => ({ gallery: g.slug, exhibit: e.slug })));
}

type Params = Promise<{ gallery: string; exhibit: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  const g = getGalleryBySlug(p.gallery);
  const e = g && getExhibitBySlug(g, p.exhibit);
  if (!g || !e) return {};
  return { title: `${e.title} — ${g.title}`, description: `${e.kicker} ${e.objective}` };
}

export default async function ExhibitPage({ params }: { params: Params }) {
  const p = await params;
  const gallery = getGalleryBySlug(p.gallery);
  const exhibit = gallery && getExhibitBySlug(gallery, p.exhibit);
  if (!gallery || !exhibit) notFound();
  const prevE = gallery.exhibits[exhibit.number - 2];
  const nextE = nextExhibit(exhibit);
  const nextG = nextGallery(gallery);
  const next = nextE
    ? { title: nextE.title, href: exhibitPath(nextE), label: `Exhibit ${String(nextE.number).padStart(2, "0")}` }
    : nextG
      ? { title: nextG.title, href: galleryPath(nextG), label: `Next gallery · ${String(nextG.number).padStart(2, "0")}` }
      : { title: "Your explorer passport", href: "/passport", label: "Journey's end" };

  return (
    <GalleryTheme accent={gallery.accent}>
      <ExhibitShell
        meta={exhibit}
        galleryNumber={gallery.number}
        galleryTitle={gallery.title}
        galleryHref={galleryPath(gallery)}
        exhibits={gallery.exhibits.map((e) => ({ id: e.id, number: e.number, title: e.title, href: exhibitPath(e) }))}
        previous={prevE ? { title: prevE.title, href: exhibitPath(prevE), label: `Exhibit ${String(prevE.number).padStart(2, "0")}` } : null}
        next={next}
      />
    </GalleryTheme>
  );
}
