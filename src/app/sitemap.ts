import type { MetadataRoute } from "next";
import { ALL_EXHIBITS, GALLERIES, WINGS, exhibitPath } from "@/content";
import { SITE } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/map",
    "/passport",
    "/about",
    ...WINGS.map((w) => `/wings/${w.id}`),
    ...GALLERIES.map((g) => `/galleries/${g.slug}`),
    ...ALL_EXHIBITS.map(exhibitPath),
  ];
  return paths.map((p) => ({ url: `${SITE.url}${p}` }));
}
