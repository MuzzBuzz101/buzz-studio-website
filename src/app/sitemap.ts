import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/data/projects";
import { siteConfig } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url },
    ...getAllSlugs().map((slug) => ({ url: `${siteConfig.url}/work/${slug}` })),
  ];
}
