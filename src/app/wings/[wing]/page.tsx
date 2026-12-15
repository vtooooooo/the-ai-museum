import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryTheme } from "@/components/museum/GalleryTheme";
import { Motif } from "@/components/museum/Motif";
import { Icon } from "@/components/ui/Icon";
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
  return w ? { title: `Wing ${w.numeral} · ${w.name}`, description: w.theme } : {};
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
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <Link href="/map" className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory-dim hover:text-ivory">
          <Icon name="arrow-left" size={15} /> Map
        </Link>
        <p className="mt-14 font-mono text-sm tracking-[0.2em] text-accent">Wing {wing.numeral}</p>
        <h1 className="mt-3 font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-none text-ivory">{wing.name}</h1>
        <p className="mt-5 max-w-xl text-xl text-ivory-dim">{wing.theme}</p>

        <ul className="mt-16 divide-y divide-line/50 border-y border-line/50">
          {galleries.map((g) => (
            <li key={g.id}>
              <Link href={galleryPath(g)} className="group flex min-h-24 items-center gap-6 py-4" style={{ ["--accent" as string]: g.accent }}>
                <Motif id={g.motif} className="h-14 w-14 shrink-0 text-accent opacity-70" />
                <span>
                  <span className="block font-mono text-xs text-accent">{g.time}</span>
                  <span className="mt-1 block font-display text-3xl text-ivory group-hover:underline group-hover:decoration-accent/50 group-hover:underline-offset-8">{g.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <nav aria-label="Other wings" className="mt-12 flex flex-wrap justify-between gap-3">
          {prev ? (
            <ButtonLink href={`/wings/${prev.id}`} variant="ghost" icon="arrow-left">
              {prev.name}
            </ButtonLink>
          ) : <span />}
          {next && (
            <ButtonLink href={`/wings/${next.id}`} variant="ghost" iconRight="arrow-right">
              {next.name}
            </ButtonLink>
          )}
        </nav>
      </div>
    </GalleryTheme>
  );
}
