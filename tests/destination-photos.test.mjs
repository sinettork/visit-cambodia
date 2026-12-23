import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";
import photos from "../src/data/destination-photos.json" with { type: "json" };
import { destinationCover, destinationPhoto, provinceBanner } from "../src/lib/destinationPhotos.ts";

test("every bundled place photo has a readable file and bilingual attribution metadata", async () => {
  for (const slug of Object.keys(photos)) {
    assert.match(slug, /^[a-z0-9-]+$/);
    const photo = destinationPhoto({ slug, image_url: null });
    assert.equal(photo.src, "/images/travel/" + slug + ".webp");
    const { width, height } = await sharp("public" + photo.src).metadata();
    assert.ok(width && height, slug);
    for (const field of ["author", "source", "license", "licenseUrl"]) assert.ok(photo.attribution[field]?.trim(), slug);
    for (const lang of ["en", "km"]) assert.ok(photo.attribution.alt[lang]?.trim(), slug);
  }
});

test("missing photos stay empty and replacement uploads use their own credit", () => {
  assert.equal(destinationPhoto({ slug: "new-listing", image_url: null }), null);
  assert.equal(destinationPhoto({ slug: "koh-kong", image_url: "" }), null);
  const src = "/images/new.webp";
  const credit = "Local photographer";
  assert.deepEqual(destinationPhoto({ slug: "angkor-wat", image_url: src, image_credit: credit }), { src, credit });
  assert.deepEqual(provinceBanner({ slug: "koh-kong", banner_image_url: src, banner_image_credit: credit }), { src, credit });
  assert.equal(provinceBanner({ slug: "new-region", banner_image_url: null, banner_image_credit: null }), null);
});

test("Koh Kong uses its public-domain photo only for the province", async () => {
  const photo = provinceBanner({ slug: "koh-kong", banner_image_url: null, banner_image_credit: null });
  assert.deepEqual(destinationCover(photo), { photo: "koh-kong" });
  assert.equal(photo.attribution.licenseUrl, "https://creativecommons.org/publicdomain/mark/1.0/");
  assert.match(photo.attribution.alt.km, /កោះកុង/);
  assert.match(photo.attribution.alt.en, /Koh Kong/);
  assert.ok((await stat("public" + photo.src)).size <= 280_000);
  assert.equal((await sharp("public" + photo.src).metadata()).format, "webp");
});
