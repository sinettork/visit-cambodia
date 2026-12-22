import test from "node:test";
import assert from "node:assert/strict";
import { rollingLimit, tooManyRequests, readAdminForm } from "../src/lib/request-guard.ts";
import { isCatalogueSlug, readExploreFilters } from "../src/lib/search.ts";
import { sharedLoad } from "../src/lib/shared-load.ts";

test("limits roll independently and denied visits do not extend a block", () => {
  const limit = rollingLimit(2, 10_000);
  assert.equal(limit("first", 0), 0);
  assert.equal(limit("first", 3_100), 0);
  assert.equal(limit("first", 3_200), 7);
  assert.equal(limit("second", 4_000), 0);
  assert.equal(limit("first", 9_999), 1);
  assert.equal(limit("first", 10_000), 0);
  assert.equal(limit("first", 10_001), 4);
  assert.equal(limit("second", 10_001), 0);
  assert.equal(limit("first", 25_000), 0);
});

test("rate responses give clients a retry time and cannot be shared by the CDN", async () => {
  const reply = tooManyRequests(37, "km");
  assert.equal(reply.status, 429);
  assert.equal(reply.headers.get("Retry-After"), "37");
  assert.match(reply.headers.get("Cache-Control"), /no-store/);
  assert.match(await reply.text(), /៣៧|37/);
});

test("admin forms enforce the body limit for both streamed and declared lengths", async () => {
  const form = body => new Request("https://example.org", { method: "POST", body });
  const small = await readAdminForm(form(new URLSearchParams({ email: "test@example.org", label: "ភ្នំពេញ" })));
  assert.equal(small.get("label"), "ភ្នំពេញ");
  const oversized = form(new URLSearchParams({ label: "a".repeat(32768) }));
  assert.equal((await readAdminForm(oversized)).status, 413);
  const largeHeader = form(new URLSearchParams());
  largeHeader.headers.set("content-length", "40000");
  assert.equal((await readAdminForm(largeHeader)).status, 413);
  assert.equal((await readAdminForm(form(new FormData()))).status, 415);
});

test("valid bilingual filters work, invalid inputs stop before the catalogue query", () => {
  const parse = input => readExploreFilters(new URLSearchParams(input), { beach: "Beach" });
  assert.deepEqual(parse({ q: " កោះរ៉ុង ", category: "beach", province: "preah-sihanouk", type: "attraction", page: "2" }), {
    q: "កោះរ៉ុង", category: "beach", province: "preah-sihanouk", type: "attraction", page: 2,
  });
  assert.equal(parse("q=Angkor+Wat").q, "Angkor Wat");
  for (const invalid of ["page=0", "page=1.5", "page=10000", "type=other", "category=missing",
    "q=first&q=second", "q=" + "+".repeat(101), "province=two+words", "q=" + "a".repeat(101)]) assert.equal(parse(invalid), null);
  assert.equal(isCatalogueSlug("angkor-wat"), true);
  assert.equal(isCatalogueSlug("a".repeat(181)), false);
});

test("concurrent public requests share work, then recover after a short failure delay", async t => {
  let now = 0;
  t.mock.method(Date, "now", () => now);
  let calls = 0;
  const load = sharedLoad(async () => {
    if (++calls === 2) throw new Error("offline");
    return calls;
  }, 100, 10);
  assert.deepEqual(await Promise.all([load(), load(), load()]), [1, 1, 1]);
  now = 99;
  assert.equal(await load(), 1);
  now = 100;
  await assert.rejects(load(), /offline/);
  now = 109;
  await assert.rejects(load(), /offline/);
  now = 110;
  assert.equal(await load(), 3);
});
