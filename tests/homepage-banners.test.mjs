import assert from "node:assert/strict";
import test from "node:test";
import { bannerFields, bannerStage, cambodiaDay } from "../src/lib/homepage-banners.ts";
import { bannerPrefix, dimensions } from "../src/lib/banner-sizes.ts";

test("one-day banners start and end at Cambodian midnight", () => {
  const banner = { status: "published", starts_on: "2027-04-14", ends_on: "2027-04-14" };
  const stage = instant => bannerStage(banner, cambodiaDay(new Date(instant)));
  assert.equal(stage("2027-04-13T16:59:59Z"), "Scheduled");
  assert.equal(stage("2027-04-13T17:00:00Z"), "Live");
  assert.equal(stage("2027-04-14T16:59:59Z"), "Live");
  assert.equal(stage("2027-04-14T17:00:00Z"), "Ended");
  assert.equal(bannerStage({ ...banner, status: "paused" }, banner.starts_on), "Paused");
});

test("only valid sizes, date ranges, links, timing and ordered slide pairs can be saved", () => {
  const form = new URLSearchParams({
    title_en: "Khmer New Year", title_km: "ចូលឆ្នាំខ្មែរ", status: "published", event_slug: "khmer-new-year",
    starts_on: "2027-04-14", ends_on: "2027-04-16", slide_seconds: "6", sort_order: "20",
    desktop: "banner-1920x900_first.webp", mobile: "banner-1080x1200_first.webp",
  });
  const first = bannerFields(form);
  assert.equal(first.error, "");
  assert.equal(dimensions("desktop"), "1920 × 900 px");
  assert.equal(dimensions("mobile"), "1080 × 1200 px");
  for (const [key, value] of Object.entries({
    title_km: " ", starts_on: "2027-02-29", ends_on: "2027-04-13", status: "unknown", event_slug: "../",
    sort_order: "-1", slide_seconds: "31", desktop: "https://example.com/a.webp", mobile: form.get("desktop"),
  })) {
    const bad = new URLSearchParams(form);
    bad.set(key, value);
    assert.ok(bannerFields(bad).error, key);
  }
  const desktop = bannerPrefix("desktop") + "second.webp";
  form.append("desktop", desktop);
  assert.ok(bannerFields(form).error);
  form.append("mobile", "");
  assert.deepEqual(bannerFields(form).values.slides, [...first.values.slides, { desktop, mobile: null }]);
  for (let i = 0; i < 7; i++) { form.append("desktop", desktop); form.append("mobile", ""); }
  assert.ok(bannerFields(form).error);
});
