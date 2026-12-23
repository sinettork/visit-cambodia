import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { allowsAdSense } from "../src/lib/adsense.ts";
import { publicSections } from "../src/lib/site.ts";

test("AdSense only loads on selected English pages", () => {
  for (const path of ["", "/plan", "/itineraries", "/regions/siem-reap", "/destinations/angkor-wat"]) {
    assert.equal(allowsAdSense("en", path), true, path);
    assert.equal(allowsAdSense("km", path), false, path);
  }
  for (const section of publicSections) assert.equal(allowsAdSense("km", "/" + section), false, section);
  for (const path of ["/privacy", "/map", "/explore", "/tools", "/saved", "/travel-budget", "/booking/hotel",
    "/experiences", "/khmer-language-culture", "/admin", "/destinations/new-place", "/regions/new-region"]) {
    assert.equal(allowsAdSense("en", path), false, path);
  }
});

test("the publisher in ads.txt matches the site verification tag and script", () => {
  const ads = readFileSync(new URL("../public/ads.txt", import.meta.url), "utf8").trim();
  const layout = readFileSync(new URL("../src/layouts/SiteLayout.astro", import.meta.url), "utf8");
  const [, account] = ads.match(/^google\.com, (pub-\d{16}), DIRECT, f08c47fec0942fa0$/) ?? [];
  assert.ok(account);
  assert.ok(layout.includes(`"ca-${account}"`));
  assert.match(layout, /name="google-adsense-account" content=\{adsenseClient\}/);
  assert.equal(layout.match(/adsbygoogle\.js\?client=\$\{adsenseClient\}/g)?.length, 1);
});
