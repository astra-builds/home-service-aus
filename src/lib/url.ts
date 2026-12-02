/**
 * The public origin of this deployment.
 *
 * Needed for `metadataBase`, sitemap entries and absolute OG image URLs. Without it, a link
 * pasted into a message renders a blank card, because relative OG image paths are not
 * resolvable by the crawler.
 *
 * Order: an explicit override, then Vercel's production domain, then the per-deployment
 * preview domain, then localhost.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;

  const preview = process.env.VERCEL_URL;
  if (preview) return `https://${preview}`;

  return "http://localhost:3000";
}
