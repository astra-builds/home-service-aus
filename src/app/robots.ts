import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The desk page is a worked example built from fixtures, and the API surface has
        // nothing worth indexing. Phase 2 adds /admin, which must also stay out.
        disallow: ["/api/", "/desk", "/admin"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
