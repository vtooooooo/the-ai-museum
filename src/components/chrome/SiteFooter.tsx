import Link from "next/link";
import { SITE } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-line/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-ivory-mute sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <p className="font-display text-base text-ivory-dim">{SITE.name}</p>
          <nav aria-label="Footer" className="flex gap-5">
            <Link className="underline-offset-4 hover:text-ivory hover:underline" href="/about">
              About
            </Link>
            <a className="underline-offset-4 hover:text-ivory hover:underline" href={SITE.repository} rel="noopener noreferrer" target="_blank">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <p>Designed &amp; developed by {SITE.creator.name}</p>
          <p>{SITE.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
