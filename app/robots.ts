import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/app/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    host: SITE_ORIGIN,
    rules: {
      allow: "/",
      // Admin and API are private. Login and the blog editor stay crawlable
      // so crawlers can read their noindex instead of indexing a bare URL.
      disallow: ["/api/", "/en/admin/", "/es/admin/"],
      userAgent: "*",
    },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
