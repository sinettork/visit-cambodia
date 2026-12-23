import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { pageRevisions } from "../src/data/page-revisions.ts";
import { activities } from "../src/data/experiences.ts";
import { buildSitemap } from "../src/lib/sitemap.ts";
import { explorePageSize, regionCardLimit, siteOrigin, travelLawSlugs } from "../src/lib/site.ts";

const record = (slug, updated_at = "2024-01-01T00:00:00Z", guideDate) => ({
  slug, updated_at, guide: guideDate ? { updated_at: guideDate } : null,
});
const place = (slug, updated, guideDate) => ({
  ...record(slug, updated, guideDate), listing_type: "attraction", province: { slug: "river" },
});
function lastmod(xml, path) {
  const loc = `<loc>${siteOrigin}${path}</loc>`;
  assert.ok(xml.includes(loc), path);
  return xml.split(loc)[1].split("</url>")[0].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
}

test("every public route has a canonical URL and reciprocal English and Khmer alternates", () => {
  const pages = readdirSync(new URL("../src/pages/[lang]/", import.meta.url))
    .filter(name => name.endsWith(".astro") && name !== "saved.astro")
    .map(name => name === "index.astro" ? "" : "/" + name.slice(0, -6));
  pages.push(...travelLawSlugs.map(slug => "/laws/" + slug), "/regions/river", "/destinations/angkor-wat");

  pages.push(...activities.map(({ slug }) => "/experiences/" + slug));
  const xml = buildSitemap([record("river")], [place("angkor-wat")]);
  assert.doesNotMatch(xml, /\/(en|km)\/saved/);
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
  const fullPage = Array.from({ length: explorePageSize }, (_, i) => place("place-" + i));
  assert.doesNotMatch(buildSitemap([], fullPage), /\?page=/);
  const xml = buildSitemap([], [...fullPage, place("a&b/<>")]);
  assert.match(xml, /<loc>[^<]+\/en\/explore\?page=2<\/loc>/);
  assert.match(xml, /<loc>[^<]+\/km\/explore\?page=2<\/loc>/);
  assert.doesNotMatch(xml, /\?page=[13]|\/admin|\/api\/|\?q=/);
  assert.ok(xml.includes("/destinations/a%26b%2F%3C%3E"));
});

test("lastmod reflects the latest record or guide edit, with identical dates across languages", () => {
  const provinces = [record("river", "2024-06-01T00:00:00Z", "2024-06-05T07:00:00+07:00")];
  const places = [
    place("beach", "2024-06-03T00:00:00Z", "2024-06-10T00:00:00Z"),
    place("museum", "2024-06-04T00:00:00Z", "2024-06-03T00:00:00Z"),
  ];
  const xml = buildSitemap(provinces, places);
  for (const prefix of ["/en", "/km"]) {
    assert.equal(lastmod(xml, prefix + "/destinations/beach"), "2024-06-10T00:00:00.000Z");
    assert.equal(lastmod(xml, prefix + "/destinations/museum"), "2024-06-04T00:00:00.000Z");
    assert.equal(lastmod(xml, prefix + "/regions/river"), "2024-06-05T00:00:00.000Z");
    assert.equal(lastmod(xml, prefix + "/explore"), "2024-06-04T00:00:00.000Z");
  }
});

test("a listing edit updates its province and the directory page containing its card", () => {
  const first = Array.from({ length: explorePageSize }, (_, i) => place("place-" + i));
  const cafe = { ...place("cafe", "2025-01-02T08:00:00Z"), listing_type: "restaurant" };
  const xml = buildSitemap([record("river"), record("kep")], [...first, cafe]);
  assert.equal(lastmod(xml, "/en/regions/river"), "2025-01-02T08:00:00.000Z");
  assert.equal(lastmod(xml, "/en/regions/kep"), "2024-01-01T00:00:00.000Z");
  assert.equal(lastmod(xml, "/en/explore"), "2024-01-01T00:00:00.000Z");
  assert.equal(lastmod(xml, "/en/explore?page=2"), "2025-01-02T08:00:00.000Z");
});

test("region dates ignore cards beyond the visible limit for a listing type", () => {
  const cards = Array.from({ length: regionCardLimit }, (_, i) => place("place-" + i));
  const xml = buildSitemap([record("river")], [...cards, place("extra", "2025-02-01T00:00:00Z")]);
  assert.equal(lastmod(xml, "/km/regions/river"), "2024-01-01T00:00:00.000Z");
  assert.equal(lastmod(xml, "/km/destinations/extra"), "2025-02-01T00:00:00.000Z");
});

test("authored destination advice and budget updates count toward lastmod", () => {
  const xml = buildSitemap([record("kampot"), record("siem-reap"), record("phnom-penh")], [place("angkor-wat"), place("koh-rong")]);
  for (const path of ["/regions/kampot", "/regions/siem-reap", "/regions/phnom-penh", "/destinations/angkor-wat", "/destinations/koh-rong", "/travel-budget", "/itineraries"]) {
    assert.equal(lastmod(xml, "/km" + path), new Date(pageRevisions[path]).toISOString());
  }
});

test("invalid, missing and future times never become request-time lastmod values", () => {
  const xml = buildSitemap([record("kep", "")], [
    place("beach", "invalid", "2999-01-01T00:00:00Z"),
    place("temple", "2024-01-02T03:04:05Z", "invalid"),
  ]);
  assert.equal(lastmod(xml, "/en/regions/kep"), undefined);
  assert.equal(lastmod(xml, "/km/destinations/beach"), undefined);
  assert.equal(lastmod(xml, "/en/destinations/temple"), "2024-01-02T03:04:05.000Z");
});
