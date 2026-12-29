import type { APIRoute } from "astro";
import { siteOrigin } from "../lib/site";

export const prerender = true;

// Public hosts return 404 for staff routes. Keep private URLs out of this file.
export const GET: APIRoute = () => new Response(
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`,
  { headers: { "Content-Type": "text/plain; charset=utf-8" } },
);
