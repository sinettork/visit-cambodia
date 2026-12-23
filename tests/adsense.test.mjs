import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { allowsAdSense } from "../src/lib/adsense.ts";
import { publicSections } from "../src/lib/site.ts";
import { europeanDefaults, googleDefaults, permittedTags, readChoices, rememberFor, shouldExpire } from "../src/lib/consent.ts";

const controller = readFileSync(new URL("../src/lib/cookieChoices.ts", import.meta.url), "utf8");
const both = { ads: true, analytics: true };
const neither = { ads: false, analytics: false };

test("both independent purposes require a current opt-in and a permitted page", () => {
  const now = 1800000000000;
  const record = JSON.stringify({ ...both, savedAt: now });
  assert.deepEqual(readChoices(record, now + rememberFor - 1), both);
  for (const raw of [null, "not-json", "{}", "null", '{"ads":"true"}', JSON.stringify({ ...both, savedAt: now + 1 })]) {
    assert.equal(readChoices(raw, now), null);
  }
  assert.equal(readChoices(record, now + rememberFor), null);
  assert.deepEqual(permittedTags(both, null), neither);
  for (const ads of [false, true]) for (const analytics of [false, true]) {
    const preference = { analytics, ads };
    assert.deepEqual(permittedTags(both, preference), preference);
    assert.deepEqual(permittedTags(neither, preference), neither);
    assert.deepEqual(permittedTags({ analytics: true, ads: false }, preference), { analytics, ads: false });
    const defaults = googleDefaults(preference);
    assert.equal(defaults.analytics_storage, analytics ? "granted" : "denied");
    assert.equal(defaults.ad_storage, ads ? "granted" : "denied");
  }
});

test("withdrawing one category preserves unrelated cookies", () => {
  const adsOnly = { analytics: false, ads: true };
  assert.ok(shouldExpire("_ga_ABCD", adsOnly));
  assert.ok(!shouldExpire("__gads", adsOnly));
  assert.ok(shouldExpire("__gads", neither));
  for (const name of ["auth", "sb-login", "trip", "_gallery"]) assert.ok(!shouldExpire(name, neither));
});

test("AdSense only loads on selected English pages", () => {
  for (const path of ["", "/plan", "/itineraries", "/regions/siem-reap", "/destinations/angkor-wat"]) {
    assert.equal(allowsAdSense("en", path), true, path);
    assert.equal(allowsAdSense("km", path), false, path);
  }
  for (const section of publicSections) assert.equal(allowsAdSense("km", "/" + section), false, section);
  for (const path of ["/about", "/contact", "/privacy", "/map", "/explore", "/tools", "/saved", "/travel-budget", "/booking/hotel",
    "/experiences", "/khmer-language-culture", "/admin", "/destinations/new-place", "/regions/new-region"]) {
    assert.equal(allowsAdSense("en", path), false, path);
  }
});

test("European consent defaults precede Google tags, including analytics on pages without ads", () => {
  const start = controller.indexOf('gtag("consent", "default", europeanDefaults)');
  assert.ok(start > 0 && start < controller.indexOf('gtag("js"') && start < controller.indexOf("gtm.js?id="));
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"]) {
    assert.equal(europeanDefaults[key], "denied");
  }
  const countries = europeanDefaults.region;
  assert.equal(new Set(countries).size, 32);
  for (const code of ["DE", "GB", "CH", "NO", "IS", "LI"]) assert.ok(countries.includes(code));
  assert.ok(!countries.includes("KH"));
});

test("the publisher in ads.txt matches the site verification tag and script", () => {
  const ads = readFileSync(new URL("../public/ads.txt", import.meta.url), "utf8").trim();
  const layout = readFileSync(new URL("../src/layouts/SiteLayout.astro", import.meta.url), "utf8");
  const [, account] = ads.match(/^google\.com, (pub-\d{16}), DIRECT, f08c47fec0942fa0$/) ?? [];
  assert.ok(account);
  assert.ok(layout.includes(`"ca-${account}"`));
  assert.match(layout, /name="google-adsense-account" content=\{adsenseClient\}/);
  assert.doesNotMatch(layout, /<script[^>]*(?:adsbygoogle\.js|googletagmanager\.com)/);
  assert.match(controller, /allowed\.ads && publisher/);
  assert.equal(controller.match(/adsbygoogle\.js\?client=/g)?.length, 1);
});
