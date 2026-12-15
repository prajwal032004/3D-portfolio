import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/data/profile";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "about/", "experience/", "projects/", "resume/", "garage/", "plants/", "pens/", "album/", "contact/", ...projects.map((p) => `projects/${p.slug}/`)];
  return pages.map((p) => ({ url: `${siteUrl}/${p}` }));
}
