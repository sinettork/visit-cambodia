import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { buildSitemap } from "../src/lib/sitemap.ts";
import { explorePageSize, siteOrigin, travelLawSlugs } from "../src/lib/site.ts";

test("every public route has a canonical URL and reciprocal English and Khmer alternates", () => {
  const pages = readdirSync(new URL("../src/pages/[lang]/", import.meta.url))
    .filter(name => name.endsWith(".astro"))
    .map(name => name === "index.astro" ? "" : "/" + name.slice(0, -6));
  pages.push(...travelLawSlugs.map(slug => "/laws/" + slug), "/regions/kampot", "/destinations/angkor-wat");

  const xml = buildSitemap(["kampot"], ["angkor-wat"]);
  const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)];
  const records = new Map(entries.map(([, url, links]) => [url, links]));
  assert.equal(records.size, entries.length);
  assert.equal(records.size, pages.length * 2);
  for (const path of pages) {
    for (const lang of ["en", "km"]) {
      const links = records.get(siteOrigin + "/" + lang + path);
      assert.ok(links, `missing /${lang}${path}`);
      for (const alternate of ["en", "km"]) {
        assert.ok(links.includes(`hreflang="${alternate}" href="${siteOrigin}/${alternate}${path}"`));
      }
    }
  }
});

test("only existing unfiltered Explore pages are listed and slugs stay inside their URL segment", () => {
  const fullPage = Array.from({ length: explorePageSize }, (_, i) => "place-" + i);
  assert.doesNotMatch(buildSitemap([], fullPage), /\?page=/);
  const xml = buildSitemap([], [...fullPage, "a&b/<>"]);
  assert.match(xml, /<loc>[^<]+\/en\/explore\?page=2<\/loc>/);
  assert.match(xml, /<loc>[^<]+\/km\/explore\?page=2<\/loc>/);
  assert.doesNotMatch(xml, /\?page=[13]|\/admin|\/api\/|\?q=/);
  assert.ok(xml.includes("/destinations/a%26b%2F%3C%3E"));
});
