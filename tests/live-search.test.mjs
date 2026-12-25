import test from "node:test";
import assert from "node:assert/strict";
import { createSearchIndex, searchKey, suggestionUrl } from "../src/lib/search-index.ts";

const angkor = { kind: "place", slug: "angkor-wat", en: "Angkor Wat", km: "ប្រាសាទអង្គរវត្ត",
  province: "siem-reap", type: "attraction", category: "history" };
const stay = { ...angkor, type: "accommodation", en: "Angkor Lodge", slug: "angkor-lodge", km: "ផ្ទះសំណាក់" };
const region = { kind: "province", en: "Siem Reap", km: "ខេត្តសៀមរាប", slug: "siem-reap" };
const options = { scope: "site" };
const find = createSearchIndex([angkor, stay, region]);

test("first character matches name prefixes and keeps the catalogue's view order", () => {
  assert.deepEqual(find("A", options), [angkor, stay]);
  assert.deepEqual(find(" a ", options, 1), [angkor]);
  assert.deepEqual(find("w", options), []);
  assert.deepEqual(find("  ", options), []);
  assert.deepEqual(find("angkor-wat", options), [angkor]);
  assert.deepEqual(find("AngkorWat", options), [angkor]);
  assert.equal(suggestionUrl(angkor, options, "en"), "/en/destinations/angkor-wat");
});

test("exact matches come before prefixes, words and other substrings", () => {
  const rank = createSearchIndex(["Water", "Sawat", "Angkor Wat", "Wat"].map(en => ({ kind: "place", en })));
  assert.deepEqual(rank("wat", options).map(x => x.en), ["Wat", "Water", "Angkor Wat", "Sawat"]);
});

test("Khmer matches with or without the temple or province prefix and keeps vowels", () => {
  assert.deepEqual(find("អ", options), [angkor]);
  assert.deepEqual(find("ប្រាសាទអង្គរ", options), [angkor]);
  assert.deepEqual(find("សៀម\u200bរាប", options), [region]);
  assert.notEqual(searchKey("កា"), searchKey("ក"));
  assert.equal(searchKey("Takéo"), "takeo");
  assert.equal(suggestionUrl(region, options, "km"), "/km/regions/siem-reap");
});

test("stay suggestions send landmarks to local stays and hotels to their guides", () => {
  const stays = { scope: "stays", type: "accommodation" };
  assert.equal(suggestionUrl(angkor, stays, "en"), "/en/explore?type=accommodation&province=siem-reap#stay-plan");
  assert.equal(suggestionUrl(region, stays, "km"), "/km/explore?type=accommodation&province=siem-reap#stay-plan");
  assert.equal(suggestionUrl(stay, stays, "en"), "/en/destinations/angkor-lodge");
  assert.deepEqual(createSearchIndex([{ ...angkor, restricted: true }])("ang", stays), []);
  assert.deepEqual(find("a", { ...options, type: "restaurant" }), []);
  assert.deepEqual(find("a", { ...options, province: "kampot" }), []);
  assert.deepEqual(find("a", { ...options, category: "food" }), []);
});

test("admin scopes respect list filters and use the private edit URLs", () => {
  const place = { ...angkor, id: 22, province: "4", status: "draft", attention: ["missing-image"] };
  const partner = { kind: "partner", id: 10, en: "Angkor Tours" };
  const page = { kind: "page", en: "Administrators", href: "/admin/users" };
  const privateFind = createSearchIndex([place, partner, page]);
  const filters = { scope: "places", attention: "missing-image", status: "draft", province: "4" };
  assert.deepEqual(privateFind("a", filters), [place]);
  assert.deepEqual(privateFind("a", { ...filters, status: "published" }), []);
  assert.deepEqual(privateFind("a", { ...filters, attention: "missing-coordinates" }), []);
  assert.equal(suggestionUrl(place, filters, "en"), "/admin/places/22");
  assert.deepEqual(privateFind("ang", { scope: "partners" }), [partner]);
  assert.equal(suggestionUrl(partner, { scope: "partners" }, "en"), "/admin/partners/10");
  assert.equal(suggestionUrl(page, { scope: "admin" }, "en"), page.href);
});
