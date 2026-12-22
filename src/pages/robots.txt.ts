import type { APIRoute } from "astro";
import { siteOrigin } from "../lib/site";

export const prerender = true;

// Leave admin URLs crawlable so crawlers can see their noindex directive.
export const GET: APIRoute = () => new Response(
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`,
  { headers: { "Content-Type": "text/plain; charset=utf-8" } },
);
