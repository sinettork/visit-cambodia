import assert from "node:assert/strict";
import test from "node:test";
import { searchMetadata } from "../src/lib/seo.ts";
import { publicSections, siteName, siteOrigin, travelLawSlugs } from "../src/lib/site.ts";

const metadata = (lang, path, options = {}) => searchMetadata({
  lang, path, canonical: siteOrigin + "/" + lang + path, ...options,
});
const graph = result => JSON.parse(result.jsonLd)["@graph"];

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
  const page = graph(metadata("km", "/regions/kampot", { guide }))[1];
  assert.equal(page.mainEntity["@type"], "TouristDestination");
  assert.equal(page.description, guide.introduction);
  assert.equal(page.mainEntity.geo, undefined);
  assert.equal(page.image, undefined);
  assert.match(metadata("km", "/regions/kampot", { guide: { ...guide, introduction: "" } }).pageDescription, /កំពត/);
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
