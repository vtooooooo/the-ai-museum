import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/chrome/Breadcrumbs";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { Motif } from "@/components/museum/Motif";
import { ButtonLink } from "@/components/ui/Button";
import { galleriesInWing, galleryPath, WINGS } from "@/content";
import type { WingId } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return WINGS.map((w) => ({ wing: w.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ wing: string }> }): Promise<Metadata> {
  const { wing } = await params;
  const w = WINGS.find((x) => x.id === wing);
  return w ? { title: `Wing ${w.numeral} · ${w.name}`, description: w.description } : {};
}

export default async function WingPage({ params }: { params: Promise<{ wing: string }> }) {
  const id = (await params).wing as WingId;
  const index = WINGS.findIndex((w) => w.id === id);
  const wing = WINGS[index];
  if (!wing) notFound();
  const galleries = galleriesInWing(wing.id);
  const prev = WINGS[index - 1];
  const next = WINGS[index + 1];

  return (
    <GalleryTheme accent={wing.accent}>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <Breadcrumbs items={[{ href: "/map", label: "Map" }, { label: `Wing ${wing.numeral} · ${wing.name}` }]} />
        <p className="eyebrow mt-12">Wing {wing.numeral}</p>
        <h1 className="mt-3 font-display text-[clamp(2.8rem,7vw,6rem)] leading-none text-ivory">{wing.name}</h1>
        <p className="mt-4 max-w-2xl font-display text-2xl italic text-accent">{wing.theme}</p>
        <p className="mt-4 max-w-2xl text-lg text-ivory-dim">{wing.description}</p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {galleries.map((g) => (
            <Link
              key={g.id}
              href={galleryPath(g)}
              className="group relative overflow-hidden rounded-[18px] border p-8 transition-colors hover:bg-ink-900"
              style={{ borderColor: `${g.accent}66` }}
            >
              <Motif id={g.motif} className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 opacity-25 transition-opacity group-hover:opacity-50" />
              <span className="relative" style={{ color: g.accent }}>
                <span className="font-mono text-sm">Gallery {String(g.number).padStart(2, "0")}</span>
              </span>
              <h2 className="relative mt-3 font-display text-4xl leading-tight text-ivory">{g.title}</h2>
              <p className="relative mt-3 max-w-md text-ivory-dim">{g.atmosphere}</p>
              <ul className="relative mt-6 space-y-1 text-sm text-ivory-mute">
                {g.exhibits.map((e) => (
                  <li key={e.id}>
                    <span className="font-mono">{e.number}.</span> {e.title}
                  </li>
                ))}
              </ul>
              <span className="relative mt-6 inline-block text-sm" style={{ color: g.accent }}>Enter gallery →</span>
            </Link>
          ))}
        </div>

        <nav aria-label="Other wings" className="mt-14 flex flex-wrap justify-between gap-3 border-t hairline pt-6">
          {prev ? (
            <ButtonLink href={`/wings/${prev.id}`} variant="ghost" icon="arrow-left">
              Wing {prev.numeral} · {prev.name}
            </ButtonLink>
          ) : (
            <ButtonLink href="/" variant="ghost" icon="arrow-left">Entrance</ButtonLink>
          )}
          {next ? (
            <ButtonLink href={`/wings/${next.id}`} variant="ghost" iconRight="arrow-right">
              Wing {next.numeral} · {next.name}
            </ButtonLink>
          ) : (
            <ButtonLink href="/passport" variant="ghost" iconRight="arrow-right">Your passport</ButtonLink>
          )}
        </nav>
      </div>
    </GalleryTheme>
  );
}
