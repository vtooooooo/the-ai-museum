import Link from "next/link";
import { SITE } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line/70">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-ivory-mute sm:px-6 md:grid-cols-[1fr_auto]">
        <div className="max-w-2xl space-y-2">
          <p className="font-display text-base text-ivory-dim">{SITE.name}</p>
          <p>
            An independent educational project inspired by Anthropic&rsquo;s Forward Deployed Engineer learning pathway. Not
            affiliated with or endorsed by Anthropic. Nova Industries, its people and its data are fictional; AI responses
            are prewritten simulations.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col md:items-end">
          <Link className="hover:text-ivory" href="/map">Museum map</Link>
          <Link className="hover:text-ivory" href="/passport">Explorer passport</Link>
          <Link className="hover:text-ivory" href="/about">About &amp; attribution</Link>
        </nav>
      </div>
    </footer>
  );
}
