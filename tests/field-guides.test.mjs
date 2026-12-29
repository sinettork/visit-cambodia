import assert from "node:assert/strict";
import test from "node:test";
import { fieldGuide, fieldGuides } from "../src/data/field-guides.ts";
import { pageRevisions } from "../src/data/page-revisions.ts";
import { menuActions, visitorActions, visitorLinks } from "../src/data/visitor-links.ts";

// Published destinations in the 29 December review. Future additions can be published independently.
const reviewed = [
  "angkor-wat", "ba-phnom-resort", "bambootrain-battambang", "banteay-chhmar",
  "bayon-temple", "bokor-national-park", "bou-sra-waterfall", "cuisine-wat-damnak",
  "elephant-valley-project-mondulkiri", "jaan-bai-restaurant", "kampi-dolphins-kratie", "kampong-chhnang-floating-villages",
  "kampong-luang-floating-village", "kep-crab-market", "kep-national-park", "kirirom-national-park",
  "koh-ker-pyramid", "koh-rong", "koh-rong-sanloem-saracen-bay", "la-plantation-pepper-farm",
  "malis-restaurant-phnom-penh", "national-museum-cambodia", "oudong-mountain-heritage", "phnom-da",
  "phnom-sampeau-bat-caves", "prasat-preah-vihear", "prey-ba-sak", "raffles-grand-hotel-angkor",
  "rikitikitavi-kampot", "rosewood-phnom-penh", "royal-palace", "sambor-prei-kuk",
  "stung-treng-ramsar-site", "ta-moan-thom", "ta-prohm", "tatai-waterfall-koh-kong",
  "veranda-natural-resort-kep", "wat-nokor-bachey", "wat-phnom-yat", "wat-preah-theat-thmor-da",
  "yeak-laom-lake",
];

test("each reviewed destination has distinct, complete English and Khmer reading and a revision", () => {
  const paragraphs = new Set();
  for (const slug of reviewed) {
    assert.ok(Date.parse(pageRevisions["/destinations/" + slug]), slug);
    for (const lang of ["en", "km"]) {
      const reading = fieldGuide(slug, lang);
      assert.equal(reading?.length, 3, slug);
      for (const text of reading) {
        assert.match(text, lang === "km" ? /[ក-អ]/ : /[a-z]/i, slug);
        assert.doesNotMatch(text, /\uFFFD|Lorem ipsum|TODO/, slug);
      }
      for (const paragraph of reading.slice(1)) {
        assert.ok(paragraph.length >= 80, slug);
        assert.ok(!paragraphs.has(paragraph), slug);
        paragraphs.add(paragraph);
      }
    }
  }
  assert.equal(fieldGuide("unlisted", "en"), undefined);
  assert.equal(fieldGuide("__proto__", "km"), undefined);
});

test("visitor actions point to reviewed destinations with HTTPS and both labels", () => {
  for (const [slug, [key, en, km]] of [...Object.entries(visitorActions), ...Object.entries(menuActions)]) {
    assert.ok(Object.hasOwn(fieldGuides, slug), slug);
    assert.equal(new URL(visitorLinks[key]).protocol, "https:");
    assert.match(en, /[A-Za-z]/);
    assert.match(km, /[ក-អ]/);
  }
});
