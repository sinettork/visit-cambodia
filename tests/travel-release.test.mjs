import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { isAdminForm } from "../src/lib/admin-request.ts";
import { governmentSources, isGovernmentLink } from "../src/lib/content-links.ts";
import { guideCopy, provinceTip } from "../src/lib/guide-copy.ts";
import { calculateBudget, initialBudget } from "../src/lib/travel-budget.ts";
import { tripGuide } from "../src/data/trip-guides.ts";

test("editor citations are limited to secure Cambodian government hosts", () => {
  const approved = "https://www.angkorenterprise.gov.kh/en/available-tickets?tab=temples";
  for (const url of [null, 1, {}, "//ctb.gov.kh", "http://ctb.gov.kh/", "https://ctb.gov.kh.example.org",
    "https://notgov.kh", "https://example.org@ctb.gov.kh/", "https://ctb.gov.kh:8080/", "javascript:void(0)"]) {
    assert.equal(isGovernmentLink(url), false);
  }
  assert.deepEqual(governmentSources([[approved, null], false, approved, "https://ctb.gov.kh/"]), [approved, "https://ctb.gov.kh/"]);
});

test("all featured trip guides have three localized decisions and an official reference", () => {
  for (const path of ["/regions/kampot", "/regions/siem-reap", "/regions/phnom-penh", "/destinations/angkor-wat", "/destinations/koh-rong"]) {
    const en = tripGuide(path, "en"), km = tripGuide(path, "km");
    assert.equal(en.stops.length, 3);
    assert.equal(km.stops.length, 3);
    assert.ok(km.stops.every(([a,b]) => /[ក-អ]/.test(a) && /[ក-អ]/.test(b)));
    assert.deepEqual(en.next.map(([url]) => url), km.next.map(([url]) => url));
    assert.ok(isGovernmentLink(km.reference[0]) && isGovernmentLink(en.reference[0]));
  }
});

test("only exact imported filler and duplicate summaries are skipped", () => {
  assert.equal(provinceTip("Choose accommodation around your route and confirm current details before booking."), "");
  assert.equal(provinceTip("សាកម្ហូបក្នុងតំបន់ និងបញ្ជាក់ព័ត៌មានមុនកុម្ម៉ង់."), "");
  assert.equal(provinceTip("Try local food at Kep Crab Market."), "Try local food at Kep Crab Market.");
  const copy = guideCopy("Test", "Kep", "Coast");
  assert.equal(copy("Coast"), undefined);
  assert.equal(copy("Coast It adds useful context to a wider trip through Kep."), undefined);
  assert.equal(copy("Coast and islands"), "Coast and islands");
  assert.equal(copy("  "), undefined);
  for (const imported of [
    "Confirm current room availability, location, facilities and booking conditions before committing.",
    "បញ្ជាក់ទីតាំង បន្ទប់ និងលក្ខខណ្ឌបច្ចុប្បន្នមុនកក់។",
    "Check current opening arrangements and menu options, and ask clearly about prices before ordering.",
    "ពិនិត្យម៉ោងបើក និងមុខម្ហូបបច្ចុប្បន្ន ហើយសួរតម្លៃមុនកុម្ម៉ង់។",
    "Verify current details directly with the operator before travelling.",
    "បញ្ជាក់ព័ត៌មានបច្ចុប្បន្នពីអ្នកផ្តល់សេវាដោយផ្ទាល់មុនទៅ។",
  ]) {
    assert.equal(copy(" " + imported + " "), undefined);
    const edited = imported + " 10:00–18:00";
    assert.equal(copy(edited), edited);
  }
});

test("weekly estimate counts rooms per night, food per day and transport and tickets once", () => {
  const result = calculateBudget(initialBudget);
  assert.equal(result.total, 482);
  assert.equal(result.person, 241);
  assert.equal(result.daily.toFixed(2), "34.43");
  assert.equal(calculateBudget({ ...initialBudget, people: 1 }).person, 316);
  assert.equal(calculateBudget({ ...initialBudget, nights: 0, days: 1, activities: 0, food: 10.55 }).total, 111.1);
});

test("only same-origin form posts reach admin mutations", () => {
  const root = "https://www.camboquest.site";
  const post = (headers, body = new URLSearchParams()) =>
    new Request(root + "/api/admin/signin", { method: "POST", headers, body });
  assert.ok(isAdminForm(post({ origin: root })));
  assert.ok(isAdminForm(post({ referer: root + "/admin/media" }, new FormData())));
  assert.equal(isAdminForm(post({})), false);
  assert.equal(isAdminForm(post({ origin: "null", referer: root })), false);
  assert.equal(isAdminForm(post({ origin: "https://example.org" })), false);
  assert.equal(isAdminForm(post({ origin: root }, "plain")), false);
  assert.equal(isAdminForm(new Request(root)), false);
});

test("Vercel prevents caching of admin pages and API responses", () => {
  const { headers } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
  for (const source of ["/admin/:path*", "/api/admin/:path*"]) {
    const rules = headers.find(rule => rule.source === source).headers;
    assert.ok(rules.some(({key, value}) => key === "Cache-Control" && value.includes("no-store")));
    assert.ok(rules.some(({key, value}) => key === "X-Robots-Tag" && value === "noindex"));
  }
});
