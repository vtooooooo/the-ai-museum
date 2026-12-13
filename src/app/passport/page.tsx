import type { Metadata } from "next";
import { Passport } from "@/components/passport/Passport";
import { buildCatalog } from "@/content/catalog";

export const metadata: Metadata = {
  title: "Explorer passport",
  description: "Your stamps, exhibits and souvenir from The AI Museum. Stored only on your device.",
};

export default function PassportPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <Passport catalog={buildCatalog()} />
    </div>
  );
}
