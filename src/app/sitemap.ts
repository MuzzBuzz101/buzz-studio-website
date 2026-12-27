import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import site from "@/generated/pages.json";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(site.pages)
    .filter((path) => path.startsWith("/"))
    .map((path) => ({ url: siteConfig.url + (path === "/" ? "" : path) }));
}
