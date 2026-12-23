import assert from "node:assert/strict";
import test from "node:test";
import { withinReach } from "../src/lib/nearby.ts";
import { locateOnce } from "../src/lib/visitorLocation.ts";

test("a single low-power location reading has a timeout and keeps only coordinates", async () => {
  let calls = 0;
  const point = await locateOnce({
    getCurrentPosition(read, _failure, options) {
      calls++;
      assert.equal(options.enableHighAccuracy, false);
      assert.ok(options.timeout > 0 && options.timeout <= 15000);
      read({ coords: { latitude: 11.55, longitude: 104.92, altitude: 40 } });
    },
  });
  assert.equal(calls, 1);
  assert.deepEqual(point, { ok: true, lat: 11.55, lng: 104.92 });
});

test("missing, denied, timed out and invalid location stay recoverable", async () => {
  for (const [code, reason] of [[1, "denied"], [2, "unavailable"], [3, "timeout"]]) {
    assert.deepEqual(await locateOnce({ getCurrentPosition(_, fail) { fail({ code }); } }), { ok: false, reason });
  }
  for (const geo of [undefined, { getCurrentPosition() { throw new Error(); } },
    { getCurrentPosition(read) { read({ coords: { latitude: 91, longitude: 0 } }); } }]) {
    assert.deepEqual(await locateOnce(geo), { ok: false, reason: "unavailable" });
  }
});

test("the nearby list is ordered by straight-line distance and never fills with faraway places", () => {
  const places = [
    { lat: 11.9, lng: 104.92 }, { lat: 11.56, lng: 104.92 },
    { lat: 13.36, lng: 103.86 }, { lat: null, lng: 104.92 },
  ];
  const ranked = withinReach({ lat: 11.55, lng: 104.92 }, places);
  assert.deepEqual(ranked.map(item => item.place), [places[1], places[0]]);
  assert.ok(ranked[0].distance > 1 && ranked[0].distance < 1.2);
  assert.deepEqual(withinReach({ lat: 0, lng: 0 }, places), []);
});
