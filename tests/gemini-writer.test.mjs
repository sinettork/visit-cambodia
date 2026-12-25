import assert from "node:assert/strict";
import test from "node:test";
import { readGeneration, placeFields } from "../src/lib/admin-writer.ts";
import { GeminiError, generateDrafts } from "../src/lib/gemini-writer.ts";
import { readPlaceGuide } from "../src/lib/place-guide-form.ts";

const request = { field: "place", language: "both", task: "write", source: "Angkor Wat · ប្រាសាទអង្គរវត្ត", message: "Keep it short." };
const pair = { en: "Angkor Wat", km: "ប្រាសាទអង្គរវត្ត" };
const output = Object.fromEntries(placeFields.map(id => [id, pair]));
const candidate = (data, finishReason = "STOP") => Response.json({
  candidates: [{ finishReason, content: { parts: [{ thought: true, text: "skip" }, { text: JSON.stringify(data) }] } }],
});

test("the server only accepts supported tasks, fields, languages and bounded notes", () => {
  const read = changes => readGeneration(new URLSearchParams({ ...request, ...changes }));
  assert.deepEqual(read({ private_email: "private" }), request);
  for (const invalid of [{ field: "constructor" }, { field: "__proto__" }, { language: "en" },
    { task: "ideas" }, { source: " " }, { source: "ក".repeat(12001) }, { message: "a".repeat(1501) },
    { field: "summary", task: "unsupported" }, { field: "name", language: "constructor" }]) {
    assert.equal(read(invalid), null);
  }
});

test("one Gemini request produces six reviewable bilingual sections without tools or key leakage", async () => {
  let calls = 0;
  const drafts = await generateDrafts(request, "fixture", async (url, options) => {
    calls++;
    assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent");
    assert.equal(options.headers["x-goog-api-key"], "fixture");
    assert.equal(options.redirect, "error");
    assert.doesNotMatch(options.body, /fixture/);
    const body = JSON.parse(options.body);
    assert.equal(body.tools, undefined);
    assert.equal(body.generationConfig.responseMimeType, "application/json");
    const schema = body.generationConfig.responseJsonSchema;
    assert.deepEqual(schema.required, ["summary", "guide_about", "guide_history", "guide_highlights", "guide_visit_plan", "guide_tips"]);
    for (const field of schema.required) assert.deepEqual(schema.properties[field].required, ["en", "km"]);
    assert.match(body.contents[0].parts[0].text, /ប្រាសាទអង្គរវត្ត/);
    return candidate({ ...output, staff: { email: "hidden" } });
  });
  assert.equal(calls, 1);
  assert.deepEqual(drafts, output);
});

test("unsupported sections are omitted without erasing existing drafts", async () => {
  const result = await generateDrafts(request, "fixture", async () => candidate({ ...output, guide_history: { en: "", km: "" } }));
  assert.equal(result.guide_history, undefined);
  assert.deepEqual(result.summary, pair);
});

test("a Khmer-only translation cannot include an English draft or other fields", async () => {
  const input = { ...request, field: "summary", language: "km", task: "translate" };
  const result = await generateDrafts(input, "fixture", async () => candidate(output));
  assert.deepEqual(result, { summary: { km: pair.km, en: "" } });
});

test("invalid, truncated and incomplete responses stay out of the editor", async () => {
  for (const response of [candidate(output, "MAX_TOKENS"), candidate({}), candidate(null),
    candidate({ ...output, summary: { en: "a".repeat(3100), km: "ខ្មែរ" } }),
    candidate({ ...output, summary: { en: "text", km: "" } }), Response.json({ candidates: [] })]) {
    await assert.rejects(generateDrafts(request, "fixture", async () => response), GeminiError);
  }
});

test("quota errors stop after one call and do not expose upstream details", async () => {
  let calls = 0;
  await assert.rejects(generateDrafts(request, "fixture", async () => {
    calls++;
    return new Response("private data", { status: 429 });
  }), err => err instanceof GeminiError && err.status === 429 && !err.message.includes("private"));
  assert.equal(calls, 1);
});

test("create and edit use the same ten guide fields and keep summary separate", () => {
  const form = new FormData();
  for (const field of placeFields) for (const lang of ["en", "km"]) form.set(field + "_" + lang, pair[lang]);
  form.set("guide_internal_notes", "private");
  const guide = readPlaceGuide(form);
  assert.equal(Object.keys(guide).length, 10);
  assert.equal(guide.history_km, pair.km);
  assert.equal(guide.visit_plan_en, pair.en);
  assert.ok(!("summary_en" in guide) && !("internal_notes" in guide));
});
