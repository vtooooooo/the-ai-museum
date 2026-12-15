import type { Metadata } from "next";
import { MuseumMap } from "@/components/museum/MuseumMap";
import { buildCatalog } from "@/content/catalog";

export const metadata: Metadata = {
  title: "Museum map",
  description: "Ten moments of an ordinary day, from 6:00 AM to 10:30 PM.",
};

export default function MapPage() {
  const catalog = buildCatalog();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none text-ivory">Your day</h1>
      <p className="mt-4 max-w-2xl text-ivory-dim">
        Follow your day from 6:00 AM to 10:30 PM — or start wherever you like.
      </p>
      <div className="mt-10">
        <MuseumMap catalog={catalog} />
      </div>
    </div>
  );
}
