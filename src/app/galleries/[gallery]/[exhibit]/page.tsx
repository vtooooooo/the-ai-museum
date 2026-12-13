import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/chrome/Breadcrumbs";
import { ExhibitShell } from "@/components/museum/ExhibitShell";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import {
  exhibitPath,
  GALLERIES,
  galleryPath,
  getExhibitBySlug,
  getGalleryBySlug,
  getWing,
  nextExhibit,
  nextGallery,
  wingPath,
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
  const wing = getWing(gallery.wingId);
  const nextE = nextExhibit(exhibit);
  const nextG = nextGallery(gallery);

  return (
    <GalleryTheme accent={gallery.accent}>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Breadcrumbs
          items={[
            { href: "/map", label: "Map" },
            { href: wingPath(wing.id), label: `Wing ${wing.numeral}` },
            { href: galleryPath(gallery), label: gallery.title },
            { label: exhibit.title },
          ]}
        />
      </div>
      <ExhibitShell
        meta={exhibit}
        galleryTitle={gallery.title}
        galleryHref={galleryPath(gallery)}
        nextExhibit={nextE ? { title: nextE.title, href: exhibitPath(nextE) } : null}
        nextGallery={nextG ? { title: nextG.title, href: galleryPath(nextG) } : null}
      />
    </GalleryTheme>
  );
}
