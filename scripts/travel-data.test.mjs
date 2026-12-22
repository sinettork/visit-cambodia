import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readAmount } from "../src/lib/currency.ts";
import { rielBanknotes } from "../src/data/riel-banknotes.ts";
import { getPhrase, phrasebookCategories } from "../src/data/tools-data.ts";
import { matchProvince } from "../src/lib/search.ts";
import { nearbyPlaces } from "../src/lib/nearby.ts";
import { readTripList, writeTripList } from "../src/lib/tripStorage.ts";
import { GET } from "../src/pages/api/exchange-rate.ts";
import { verifiedHours } from "../src/data/visit-notes.ts";
import { placeHighlight, regionalDishes, traditionalArts } from "../src/data/cambodia-guides.ts";

test("each Khmer phrase has a unique local MP3 with its Khmer text as the title", () => {
  const used = new Set();
  for (const { audio, km } of phrasebookCategories.flatMap(category => category.phrases)) {
    assert.match(audio, /^[a-z0-9-]+$/);
    assert.ok(!used.has(audio), `Duplicate audio for ${km}`);
    used.add(audio);
    const clip = readFileSync(new URL(`../public/audio/khmer/${audio}.mp3`, import.meta.url));
    assert.equal(clip.subarray(0, 3).toString(), "ID3");
    assert.ok(clip.includes(Buffer.from(km, "utf16le")), `Mismatched phrase in ${audio}.mp3`);
  }
});

test("formal Khmer greetings distinguish លា and keep the full spoken question", () => {
  const goodbye = getPhrase("goodbye-formal");
  assert.equal(goodbye.km, "ជម្រាបលា");
  assert.equal(goodbye.phonetic, "Chum reap lea");
  assert.equal(getPhrase("hello-formal").km, "ជម្រាបសួរ");
  assert.equal(getPhrase("how-are-you").phonetic, "Sok sabay chea te?");
});

test("repeated Khmer words use consistent learner spellings", () => {
  for (const { km, phonetic } of phrasebookCategories.flatMap(group => group.phrases)) {
    for (const [word, spelling] of [["ថ្លៃ", "thlai"], ["មួយ", "muoy"], ["ខ្ញុំ", "knyom"], ["បន្ទប់", "bantup"]]) {
      if (km.includes(word)) assert.ok(phonetic.toLowerCase().includes(spelling), km);
    }
  }
});

test("riel gallery pairs distinct front and back previews with each denomination", () => {
  assert.deepEqual(rielBanknotes.map(note => note.value), [
    50, 100, 200, 500, 1000, 2000, 5000, 10000, 15000, 20000, 30000, 50000, 100000, 200000,
  ]);
  assert.deepEqual(rielBanknotes.filter(note => note.issued === "2026-09-25").map(note => note.value), [50000, 100000]);
  const previews = new Set();
  for (const note of rielBanknotes) {
    assert.equal(new Date(note.issued).toISOString().slice(0, 10), note.issued);
    for (const side of ["front", "back"]) {
      const src = note[side];
      assert.ok(src.startsWith("/images/riel/") || src.startsWith("https://nbc.gov.kh/_next/image?"));
      assert.ok(!previews.has(src));
      previews.add(src);
      assert.match(note.en[side], /[a-z]/i);
      assert.match(note.km[side], /\p{Script=Khmer}/u);
    }
  }
});

test("local highlights fill gaps without attributing an editor’s text to the Tourism Board", () => {
  assert.match(placeHighlight("koh-ker-pyramid", "km", "  ").text, /ប្រាសាទប្រាង្គ/);
  assert.equal(placeHighlight("koh-ker-pyramid", "en", null).source, "https://ctb.gov.kh/travel-tips/4");
  const edited = placeHighlight("koh-ker-pyramid", "en", "A guide’s own notes");
  assert.equal(edited.text, "A guide’s own notes");
  assert.equal(edited.source, undefined);
  assert.equal(placeHighlight("unlisted", "km"), undefined);
});

test("regional dishes and arts have Khmer and English copy and article links", () => {
  for (const note of [...regionalDishes, ...traditionalArts]) {
    for (const part of [note.title, note.body]) {
      assert.match(part.km, /\p{Script=Khmer}/u);
      assert.match(part.en, /[a-z]/i);
    }
    assert.match(note.source, /^https:\/\/ctb\.gov\.kh\/travel-tips\/\d+$/);
    assert.equal(new URL(note.khmerSource).protocol, "https:");
  }
});

test("verified visitor times apply to empty or known seed values and respect edits", () => {
  assert.equal(verifiedHours("sambor-prei-kuk", null)?.hours, "07:30–17:00");
  assert.equal(verifiedHours("phnom-da", "08:00-17:00")?.hours, "08:00–17:00");
  assert.equal(verifiedHours("jaan-bai-restaurant", "11:00-22:00")?.hours, "10:00–22:00");
  assert.equal(verifiedHours("phnom-da", "09:00-15:00"), undefined);
  assert.equal(verifiedHours("banteay-chhmar", null), undefined);
});

test("nearby results stay in distance order regardless of photos", () => {
  const start = { slug: "start", lat: 12, lng: 104 };
  const close = { slug: "close", lat: 12.1, lng: 104, image_url: null };
  const next = { slug: "next", lat: 12.2, lng: 104, image_url: "/image.webp" };
  const far = { slug: "far", lat: 13, lng: 104 };
  const unknown = { slug: "unknown", lat: null, lng: 104 };
  const local = nearbyPlaces(start, [far, next, start, unknown, close]);
  assert.deepEqual(local.items.map(item => item.place.slug), ["close", "next"]);
  assert.equal(local.furtherAway, false);
  assert.equal(local.items[0].distance.toFixed(1), "11.1");
  const remote = nearbyPlaces(start, [far, unknown, start]);
  assert.equal(remote.furtherAway, true);
  assert.deepEqual(remote.items.map(item => item.place.slug), ["far"]);
  assert.deepEqual(nearbyPlaces(unknown, [start, next]).items, []);
});

test("failed saves and clears leave the stored trip intact", t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
  const fail = () => { throw new Error("Storage unavailable"); };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => '["angkor-wat"]', setItem: fail, removeItem: fail },
  });
  assert.equal(writeTripList("saved", ["bayon-temple"]), false);
  assert.equal(writeTripList("saved", []), false);
  assert.deepEqual([...readTripList("saved")], ["angkor-wat"]);
});

test("amounts accept Khmer, Latin and grouped digits", () => {
  for (const text of ["4100", "៤១០០", "4,100", "៤ ១០០", "4\u00a0100"]) {
    assert.equal(readAmount(text, true), 4100);
  }
  assert.equal(readAmount("១០.៥០"), 10.5);
  assert.equal(readAmount("4,100.5", true), null);
  for (const text of ["", "4,10", "-2", "1.2,345", "1e3", "Infinity"]) {
    assert.equal(readAmount(text), null);
  }
});

test("province matches are exact across scripts, accents and catalogue slugs", () => {
  const provinces = [
    { name_en: "Kandal", name_km: "កណ្ដាល", slug: "kandal" },
    { name_en: "Sihanoukville", name_km: "ព្រះសីហនុ", slug: "preah-sihanouk" },
    { name_en: "Kratie", name_km: "ក្រចេះ", slug: "kratie" },
  ];
  assert.equal(matchProvince(provinces, "ខេត្តកណ្តាល"), provinces[0]);
  assert.equal(matchProvince(provinces, "Preah Sihanouk"), provinces[1]);
  assert.equal(matchProvince(provinces, "SIHANOUKVILLE"), provinces[1]);
  assert.equal(matchProvince(provinces, "Kratié Province"), provinces[2]);
  assert.equal(matchProvince(provinces, "Kratie dolphins"), undefined);
});

const bank = { currency_id: "USD", symbol: "USD/KHR", unit: 1, average: 4075, valid_date: "2026-12-21" };

test("the rate uses the Cambodian calendar day and accepts a weekend gap", async t => {
  let now = Date.parse("2026-12-20T17:01Z");
  t.mock.method(Date, "now", () => now);
  const request = t.mock.method(globalThis, "fetch", async () => Response.json({ data: bank }));
  for (const date of ["2026-12-21", "2026-12-18"]) {
    request.mock.mockImplementation(async () => Response.json({ data: { ...bank, valid_date: date } }));
    const response = await GET();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { rate: 4075, date });
    assert.deepEqual(await (await GET()).json(), { rate: 4075, date });
    now += 300_000;
  }
  assert.equal(request.mock.callCount(), 2);
});

test("invalid, stale, future and unavailable rates leave manual entry available", async t => {
  let now = Date.parse("2026-12-21T06:00Z");
  t.mock.method(Date, "now", () => now);
  const request = t.mock.method(globalThis, "fetch");
  for (const changes of [
    { unit: 100 }, { currency_id: "EUR" }, { symbol: "KHR/USD" }, { average: 0 }, { average: "4075" },
    { valid_date: "2026-12-17" }, { valid_date: "2026-12-22" }, { valid_date: "unknown" },
  ]) {
    request.mock.mockImplementation(async () => Response.json({ data: { ...bank, ...changes } }));
    assert.equal((await GET()).status, 503);
    now += 20_000;
  }
  request.mock.mockImplementation(async () => new Response("", { status: 403 }));
  assert.equal((await GET()).status, 503);
  request.mock.mockImplementation(async () => { throw new Error("offline"); });
  now += 20_000;
  const offline = await GET();
  assert.equal(request.mock.callCount(), 10);
  assert.equal(offline.status, 503);
  assert.equal(offline.headers.get("Cache-Control"), "no-store");
});
