import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExhibitView } from "@/components/exhibit/ExhibitView";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { badgePath, exhibitPath, GALLERIES, galleryPath, getExhibitBySlug, getGalleryBySlug, nextExhibit } from "@/content";
import { UI } from "@/content/ui";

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
  return { title: `${e.title} — ${g.title}`, description: `${g.time} · ${g.title}: ${e.title}.` };
}

export default async function ExhibitPage({ params }: { params: Params }) {
  const p = await params;
  const gallery = getGalleryBySlug(p.gallery);
  const exhibit = gallery && getExhibitBySlug(gallery, p.exhibit);
  if (!gallery || !exhibit) notFound();
  const n = nextExhibit(exhibit);
  const next = n ? { href: exhibitPath(n), label: UI.nextExhibit } : { href: badgePath(gallery), label: UI.collectBadge };
  return (
    <GalleryTheme accent={gallery.accent}>
      <ExhibitView
        exhibit={exhibit}
        gallery={{ title: gallery.title, time: gallery.time, href: galleryPath(gallery) }}
        siblings={gallery.exhibits.map((e) => ({ id: e.id, number: e.number, title: e.title, href: exhibitPath(e) }))}
        next={next}
      />
    </GalleryTheme>
  );
}
