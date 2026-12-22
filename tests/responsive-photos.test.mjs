import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";
import { encodeWebp } from "../src/lib/webp.ts";
import { cardSource, responsivePhoto } from "../src/lib/responsivePhoto.ts";

test("photo variants fit the delivery budget and preserve the original aspect ratio", async () => {
  const input = await readFile(new URL("../public/images/travel/angkor-dawn.webp", import.meta.url));
  const { width, height } = await sharp(input).metadata();
  for (const [size, budget] of [[1920, 280_000], [480, 58_000]]) {
    const output = await encodeWebp(input, size, budget);
    assert.ok(output && output.data.length <= budget);
    assert.equal(output.info.format, "webp");
    assert.ok(output.info.width <= size);
    assert.ok(Math.abs(output.info.height - output.info.width * height / width) <= 1);
  }
});

test("cards keep their photo identity and use only the available thumbnail sizes", () => {
  const src = "/images/travel/koh-rong.webp";
  globalThis.__TRAVEL_PHOTOS__ = { [src]: { 256: "small.webp", 768: "medium.webp", 1080: "large.webp" } };
  globalThis.__CARD_PHOTOS__ = { [src]: { 464: "small.avif", 768: "medium.avif", 1080: "large.avif" } };
  try {
    assert.equal(cardSource(src, 768), "small.avif 464w, medium.avif 768w");
    assert.equal(cardSource(src, 256), undefined);
    const card = responsivePhoto(src, "50vw", 768);
    assert.equal(card["data-photo"], src);
    assert.equal(card.srcset, "small.webp 256w, medium.webp 768w");
    assert.equal(card.src, "medium.webp");
    const bucket = "https://example.com/storage/v1/object/public/admin-media/";
    const upload = bucket + "place-123-w1600.webp";
    assert.equal(cardSource(upload, 768), undefined);
    assert.equal(responsivePhoto(upload, "50vw").srcset, bucket + "thumbs/place-123.webp 640w, " + upload + " 1600w");
    assert.deepEqual(responsivePhoto(bucket + "old.webp", "50vw"), { src: bucket + "old.webp" });
  } finally {
    delete globalThis.__TRAVEL_PHOTOS__;
    delete globalThis.__CARD_PHOTOS__;
  }
});
