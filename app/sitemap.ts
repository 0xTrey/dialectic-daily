import type { MetadataRoute } from "next";

import { publicBriefs } from "@/lib/public-briefs";
import { libraryItems, siteUrl } from "@/lib/site";

const staticRoutes = ["/", "/archive", "/about", "/standards", "/faq", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = Array.from(
    new Set([
      ...staticRoutes,
      ...libraryItems.map((item) => item.href),
      ...publicBriefs.map((brief) => `/briefs/${brief.slug}`),
    ]),
  );

  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
  }));
}
