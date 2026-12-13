import type { Metadata } from "next";
import { MuseumMap } from "@/components/museum/MuseumMap";
import { buildCatalog } from "@/content/catalog";

export const metadata: Metadata = {
  title: "Museum map",
  description: "Five wings and ten galleries. See where you've been and choose where to go next.",
};

export default function MapPage() {
  const catalog = buildCatalog();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <p className="eyebrow">Floor plan</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none text-ivory">The museum map</h1>
      <p className="mt-4 max-w-2xl text-ivory-dim">
        Five wings radiate from the atrium. Every room is open — start wherever your curiosity points.
      </p>
      <div className="mt-10">
        <MuseumMap catalog={catalog} />
      </div>
    </div>
  );
}
