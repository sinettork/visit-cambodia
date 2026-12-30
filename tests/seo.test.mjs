import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";
import { searchMetadata } from "../src/lib/seo.ts";
import { guideDirectory } from "../src/lib/guide-directory.ts";
import { provinceSummaries } from "../src/data/province-summaries.ts";
import { publicSections, siteName, siteOrigin, travelLawSlugs } from "../src/lib/site.ts";

const metadata = (lang, path, options = {}) => searchMetadata({
  lang, path, canonical: siteOrigin + "/" + lang + path, ...options,
});
const graph = result => JSON.parse(result.jsonLd)["@graph"];

test("homepage links each published guide to the proper language and province", () => {
  const entries = [
    { kind: "place", province: "siem-reap", slug: "angkor-wat", en: "Angkor Wat", km: "អង្គរវត្ត" },
    { kind: "place", province: "oddar-meanchey", slug: "ta-moan-thom", en: "Temple", restricted: true },
    { kind: "province", slug: "siem-reap", en: "Siem Reap", km: "សៀមរាប" },
    { kind: "province", slug: "oddar-meanchey", en: "Oddar Meanchey" },
    { kind: "province", slug: "new-region", en: "New region" },
    { kind: "place", province: "missing", slug: "orphan", en: "Orphan" },
    { kind: "place", province: "siem-reap", slug: "../invalid", en: "Invalid" },
    { kind: "page", slug: "other", en: "Other" },
  ];
  assert.deepEqual(guideDirectory([], "en"), []);
  for (const lang of ["en", "km"]) {
    const regions = guideDirectory(entries, lang).flatMap(group => group.members);
    assert.deepEqual(regions.map(r => r.href), ["siem-reap", "oddar-meanchey", "new-region"].map(slug => `/${lang}/regions/${slug}`));
    const places = regions.flatMap(r => r.places);
    assert.equal(places.length, 2);
    assert.equal(places[0].href, `/${lang}/destinations/angkor-wat`);
    assert.equal(places[0].name, entries[0][lang]);
    assert.equal(places[1].restricted, true);
  }
});

test("regional summaries are unique, localized and only used for the matching guide", () => {
  for (const lang of ["km", "en"]) {
    const descriptions = Object.entries(provinceSummaries).map(([path, copy]) => {
      const result = metadata(lang, path, { guide: { kind: "region", name: "Region", links: [], introduction: "Generic." } });
      assert.equal(result.pageDescription, copy[lang]);
      assert.equal(/[\u1780-\u17ff]/.test(copy[lang]), lang === "km");
      return copy[lang];
    });
    assert.equal(new Set(descriptions).size, descriptions.length);
  }
});

test("both homepages identify the same CamboQuest publisher and full wordmark", async () => {
  for (const lang of ["en", "km"]) {
    const nodes = graph(metadata(lang, ""));
    const publisher = nodes.find(node => node["@type"] === "Organization");
    assert.equal(nodes[0].publisher["@id"], publisher["@id"]);
    assert.equal(publisher.name, siteName);
    assert.equal(publisher.url, siteOrigin + "/");
    assert.equal(publisher.logo, siteOrigin + "/camboquest-logo.png");
  }
  for (const [file, width, height] of [
    ["favicon.png", 192, 192], ["apple-touch-icon.png", 180, 180], ["camboquest-logo.png", 1200, 300],
  ]) {
    const image = await sharp("public/" + file).metadata();
    assert.deepEqual([image.format, image.width, image.height], ["png", width, height]);
  }
});

test("tab icons keep red Cambo above black Quest at every ICO size", async () => {
  const ico = await readFile("public/favicon.ico");
  const sizes = [16, 32, 48, 96];
  assert.equal(ico.readUInt16LE(4), sizes.length);
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index;
    const offset = ico.readUInt32LE(entry + 12);
    const image = sharp(ico.subarray(offset, offset + ico.readUInt32LE(entry + 8)));
    const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.width, size);
    assert.equal(info.height, size);
    // A side-by-side monogram puts both colours in both halves.
    const top = data.subarray(0, data.length / 2);
    const bottom = data.subarray(data.length / 2);
    const hasRed = pixels => pixels.some((r, i) => i % 3 === 0 && r - pixels[i + 1] > 80);
    assert.ok(hasRed(top) && !hasRed(bottom), `Unexpected red lettering at ${size}px`);
    assert.ok(bottom.some(value => value < 90), `Missing black lettering at ${size}px`);
  }
});

test("every public section has distinct localized copy and a consistent graph", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const lang of ["en", "km"]) {
    for (const path of ["", ...publicSections.map(s => "/" + s), ...travelLawSlugs.map(s => "/laws/" + s)]) {
      const result = metadata(lang, path);
      const [site, page] = graph(result);
      assert.equal(site.name, siteName);
      assert.equal(site.url, siteOrigin + "/");
      assert.equal(page.url, siteOrigin + "/" + lang + path);
      assert.equal(page.isPartOf["@id"], site["@id"]);
      assert.equal(page.inLanguage, lang);
      assert.equal(page.name, result.pageTitle);
      assert.equal(page.description, result.pageDescription);
      assert(page.name.includes(siteName));
      if (lang === "km") {
        assert.match(page.name, /[ក-អ]/);
        assert.match(page.description, /[ក-អ]/);
      }
      assert(!titles.has(page.name), page.name);
      assert(!descriptions.has(page.description), page.description);
      titles.add(page.name);
      descriptions.add(page.description);
    }
  }
});

test("directory pagination retains its canonical query and the page's own destinations", () => {
  for (const lang of ["en", "km"]) {
    const result = metadata(lang, "/explore", {
      canonical: siteOrigin + "/" + lang + "/explore?page=2",
      directory: { page: 2, examples: ["Norry", "Yeak Laom"] },
    });
    assert.match(result.pageTitle, lang === "en" ? /Page 2/ : /ទំព័រ ២/);
    assert.match(result.pageDescription, /Yeak Laom/);
    assert.equal(graph(result)[1].url, siteOrigin + "/" + lang + "/explore?page=2");
  }
});

const place = {
  kind: "place", name: "Pepper farm", introduction: "Taste Kampot pepper. More information.",
  province: "Kampot", lat: 10.6, lng: 104.2, image: "/images/farm.webp",
  links: [{ label: "Destinations", href: "/en/explore" }, { label: "Kampot", href: "/en/regions/kampot" }],
};

test("guide markup uses the visible breadcrumb, listing type, location and optional image", () => {
  for (const [listingType, expected] of Object.entries({
    attraction: "TouristAttraction", accommodation: "LodgingBusiness", restaurant: "Restaurant", other: "Place",
  })) {
    const result = metadata("en", "/destinations/farm", { guide: { ...place, listingType } });
    const page = graph(result)[1];
    assert.equal(page.mainEntity["@type"], expected);
    assert.equal(page.mainEntity.address.addressRegion, "Kampot");
    assert.equal(page.mainEntity.geo.latitude, 10.6);
    assert.equal(page.mainEntity.image, siteOrigin + place.image);
    assert.equal(page.description, "Taste Kampot pepper.");
    assert.deepEqual(page.breadcrumb.itemListElement.map(c => [c.name, c.position, c.item]), [
      ["Destinations", 1, siteOrigin + "/en/explore"], ["Kampot", 2, siteOrigin + "/en/regions/kampot"],
      ["Pepper farm", 3, page.url],
    ]);
  }
});

test("regional copy preserves Khmer sentences and avoids incomplete location or image data", () => {
  const guide = { kind: "region", name: "កំពត", introduction: "កំពតល្បីខាងម្រេច។ ទៅលេងបូកគោ។",
    links: [{ label: "គោលដៅ", href: "/km/explore" }], image: "javascript:void(0)", lat: 10.6, lng: null };
  const page = graph(metadata("km", "/regions/other", { guide }))[1];
  assert.equal(page.mainEntity["@type"], "TouristDestination");
  assert.equal(page.description, guide.introduction);
  assert.equal(page.mainEntity.geo, undefined);
  assert.equal(page.image, undefined);
  assert.match(metadata("km", "/regions/other", { guide: { ...guide, introduction: "" } }).pageDescription, /កំពត/);
});

test("visitor searches lead with the subject and describe the correct destination in both languages", () => {
  for (const lang of ["en", "km"]) {
    const home = metadata(lang, "");
    assert.match(home.pageTitle, lang === "en" ? /^Cambodia Travel Guide/ : /^មគ្គុទ្ទេសក៍ទេសចរណ៍កម្ពុជា/);
    const [name, alternateName] = lang === "en" ? ["Siem Reap", "សៀមរាប"] : ["សៀមរាប", "Siem Reap"];
    const temple = lang === "en" ? "Angkor Wat" : "ប្រាសាទអង្គរវត្ត";
    const guide = { kind: "region", name, alternateName, introduction: "", links: [],
      attractions: [{ slug: "angkor-wat", name: temple }] };
    const region = metadata(lang, "/regions/siem-reap", { guide });
    assert.ok(home.pageDescription.includes(name));
    assert.ok(region.pageTitle.includes(name));
    assert.match(region.pageDescription, lang === "en" ? /Angkor Wat/ : /អង្គរវត្ត/);
    const destination = graph(region)[1].mainEntity;
    assert.equal(destination.alternateName, alternateName);
    assert.equal(destination.containedInPlace.name, lang === "en" ? "Cambodia" : "កម្ពុជា");
    const attraction = graph(metadata(lang, "/destinations/angkor-wat", {
      guide: { kind: "place", name: temple, province: name, provinceSlug: "siem-reap", introduction: "", links: [], listingType: "attraction" },
    }))[1].mainEntity;
    assert.equal(destination.containsPlace[0]["@id"], attraction["@id"]);
    assert.equal(destination.containsPlace[0].name, attraction.name);
    assert.equal(attraction.containedInPlace["@id"], destination["@id"]);
    assert.equal(attraction.containedInPlace.name, name);
    assert.deepEqual(attraction.containedInPlace.containedInPlace, destination.containedInPlace);
    assert.equal(attraction.containsPlace, undefined);
  }
});

test("an access advisory takes priority over ordinary visitor details", () => {
  const result = metadata("en", "/destinations/angkor-wat", { guide: { ...place, name: "Example", restricted: true } });
  assert.match(result.pageTitle, /Access Restrictions/);
  assert.doesNotMatch(result.pageDescription, /opening hours/);
});

test("JSON-LD safely round-trips editor and search text containing HTML", () => {
  const name = 'Museum "</script><i> & gallery';
  for (const result of [
    metadata("en", "/destinations/museum", { guide: { ...place, name } }),
    metadata("en", "/explore", { directory: { page: 1, filter: name, examples: [] } }),
  ]) {
    assert(!result.jsonLd.includes("<"));
    assert(graph(result)[1].name.includes(name));
  }
});
