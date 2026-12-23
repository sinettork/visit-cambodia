import { pageRevisions } from "../data/page-revisions.ts";
import { activities } from "../data/experiences.ts";
import { explorePageSize, publicSections, regionCardLimit, siteOrigin, travelLawSlugs } from "./site.ts";

const languages = ["en", "km"] as const;

type SitemapRecord = {
  slug: string;
  updated_at: string;
  guide: { updated_at: string } | null;
};

type SitemapPlace = SitemapRecord & { listing_type: string; province: { slug: string } };

export function buildSitemap(provinces: SitemapRecord[], places: SitemapPlace[]) {
  const paths = new Map<string, number | undefined>();
  const now = Date.now();
  function add(path: string, ...dates: (string | undefined)[]) {
    let latest = paths.get(path);
    for (const date of [pageRevisions[path], ...dates]) {
      if (!date) continue;
      const time = Date.parse(date);
      if (Number.isFinite(time) && time <= now && (latest === undefined || time > latest)) latest = time;
    }
    paths.set(path, latest);
  }

  const sections = ["", ...publicSections.filter(slug => slug !== "saved").map(slug => "/" + slug),
    ...travelLawSlugs.map(slug => "/laws/" + slug)];
  for (const path of sections) add(path);
  for (const { slug } of activities) add("/experiences/" + slug, pageRevisions["/experiences"]);
  for (const province of provinces) {
    add("/regions/" + encodeURIComponent(province.slug), province.updated_at, province.guide?.updated_at);
  }
  const regionCounts = new Map<string, number>();
  for (const [index, place] of places.entries()) {
    add("/destinations/" + encodeURIComponent(place.slug), place.updated_at, place.guide?.updated_at);

    // Region and directory cards display the place record, not its full guide.
    const region = "/regions/" + encodeURIComponent(place.province.slug);
    const group = region + "/" + place.listing_type;
    const count = (regionCounts.get(group) ?? 0) + 1;
    regionCounts.set(group, count);
    if (paths.has(region) && count <= regionCardLimit) add(region, place.updated_at);
    const page = Math.floor(index / explorePageSize) + 1;
    add(page === 1 ? "/explore" : "/explore?page=" + page, place.updated_at);
  }

  const entries: string[] = [];
  for (const [path, updated] of paths) {
    const lastmod = updated === undefined ? "" : `\n    <lastmod>${new Date(updated).toISOString()}</lastmod>`;
    const urls = languages.map(lang => siteOrigin + "/" + lang + path);
    const alternates = languages.map((lang, i) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${urls[i]}" />`
    ).join("\n");
    for (const url of urls) {
      entries.push(`  <url>\n    <loc>${url}</loc>${lastmod}\n${alternates}\n  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>\n`;
}
