import assert from "node:assert/strict";
import test from "node:test";
import { savedTrip, sharedPlaces } from "../src/lib/shared-places.ts";

const stops = ["angkor-wat", "koh-rong", "royal-palace", "ta-prohm"].map(slug => ({
  slug, name: slug.toUpperCase(), cover: { photo: slug },
}));
const catalogue = new Set(stops.map(place => place.slug));

test("a shared link includes every stop even when the image only previews a few", () => {
  const trip = savedTrip(stops, false);
  assert.match(trip.story.message, /\+ 2 more/);
  assert.equal(trip.story.photo, "angkor-wat");
  assert.equal(trip.hash, "#places=angkor-wat,koh-rong,royal-palace,ta-prohm");
  assert.equal(savedTrip(stops, true).hash, trip.hash);
  assert.deepEqual(sharedPlaces(trip.hash, catalogue), { places: catalogue, incomplete: false });
  assert.equal(savedTrip([], false), null);
});

test("unknown or empty shared lists never fall back to personal favorites", () => {
  assert.equal(sharedPlaces("", catalogue), null);
  assert.equal(sharedPlaces("#top", catalogue), null);
  for (const hash of ["#places=", "#places=gone", "#places=%3Cscript%3E"]) {
    assert.deepEqual(sharedPlaces(hash, catalogue), { places: new Set(), incomplete: true });
  }
  assert.deepEqual(sharedPlaces("#places=angkor-wat%2Cgone,angkor-wat", catalogue),
    { places: new Set(["angkor-wat"]), incomplete: true });
});
