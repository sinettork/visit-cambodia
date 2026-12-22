import { explorePageSize, publicSections, siteOrigin, travelLawSlugs } from "./site.ts";

const languages = ["en", "km"] as const;

export function buildSitemap(provinces: string[], places: string[]) {
  const paths = new Set(["", ...publicSections.map(section => "/" + section)]);
  for (const slug of travelLawSlugs) paths.add("/laws/" + slug);
  for (const slug of provinces) paths.add("/regions/" + encodeURIComponent(slug));
  for (const slug of places) paths.add("/destinations/" + encodeURIComponent(slug));

  // Only the unfiltered directory has stable, numbered pages.
  for (let page = 2; page <= Math.ceil(places.length / explorePageSize); page++) {
    paths.add("/explore?page=" + page);
  }

  const entries: string[] = [];
  for (const path of paths) {
    const urls = languages.map(lang => siteOrigin + "/" + lang + path);
    const alternates = languages.map((lang, i) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${urls[i]}" />`
    ).join("\n");
    for (const url of urls) {
      entries.push(`  <url>\n    <loc>${url}</loc>\n${alternates}\n  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>\n`;
}
