import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeView } from "@/components/exhibit/GalleryParts";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { Icon } from "@/components/ui/Icon";
import { exhibitPath, GALLERIES, galleryPath, getGalleryBySlug, nextGallery } from "@/content";
import { UI } from "@/content/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERIES.map((g) => ({ gallery: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ gallery: string }> }): Promise<Metadata> {
  const g = getGalleryBySlug((await params).gallery);
  if (!g) return {};
  return { title: `${g.badge.name} — ${g.title}`, description: g.summary };
}

export default async function BadgePage({ params }: { params: Promise<{ gallery: string }> }) {
  const gallery = getGalleryBySlug((await params).gallery);
  if (!gallery) notFound();
  const n = nextGallery(gallery);
  return (
    <GalleryTheme accent={gallery.accent}>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6">
        <Link href={galleryPath(gallery)} className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-dim hover:text-ivory">
          <Icon name="arrow-left" size={15} />
          <span>
            <span className="font-mono text-xs text-accent">{gallery.time}</span> {gallery.title}
          </span>
        </Link>
        <div className="mt-12 sm:mt-16">
          <BadgeView
            gallery={{ id: gallery.id, number: gallery.number, accent: gallery.accent, motif: gallery.motif, badge: gallery.badge, title: gallery.title }}
            summary={gallery.summary}
            rooms={gallery.exhibits.map((e) => ({ id: e.id, number: e.number, title: e.title, href: exhibitPath(e) }))}
            next={n ? { href: galleryPath(n), label: `${UI.badge.next}: ${n.time} · ${n.title}` } : null}
            isLast={!n}
          />
        </div>
      </div>
    </GalleryTheme>
  );
}
