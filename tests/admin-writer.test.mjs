import test from "node:test";
import assert from "node:assert/strict";
import { draftLimit, splitReply, writingPrompt } from "../src/lib/admin-writer.ts";

const request = {
  field: "summary", task: "write", language: "both",
  source: "Angkor Wat · ប្រាសាទអង្គរវត្ត", message: "សូមសរសេរមួយប្រយោគ",
};

test("bilingual prompts include public notes, a request and the two reply headings", () => {
  const prompt = writingPrompt({ ...request, email: "private", internal_notes: "private" });
  assert.doesNotMatch(prompt, /private/);
  for (const text of [request.message, request.source, "EN:", "KM:", "Summary"]) assert.ok(prompt.includes(text));
});

test("the prompt requests only the selected language and writing task", () => {
  const translate = writingPrompt({ ...request, task: "translate", language: "km" });
  assert.match(translate, /Translate.*ខ្មែរ/);
  assert.doesNotMatch(translate, /EN:/);
  const ideas = writingPrompt({ ...request, task: "ideas", language: "en", field: "title" });
  assert.match(ideas, /Suggest ideas for Event banner title in English/);
  assert.match(ideas, /150 characters/);
  assert.equal(draftLimit("name"), 120);
  assert.equal(draftLimit("image_alt"), 240);
});

test("pasting labelled replies keeps paragraphs and handles either language order", () => {
  const drafts = { en: "Angkor Wat\n\nAt sunrise.", km: "ប្រាសាទអង្គរវត្ត" };
  assert.deepEqual(splitReply("EN: Angkor Wat\r\n\r\nAt sunrise.\r\nKM: ប្រាសាទអង្គរវត្ត"), drafts);
  assert.deepEqual(splitReply("**ខ្មែរ៖** ប្រាសាទអង្គរវត្ត\n## English:\nAngkor Wat\n\nAt sunrise."), drafts);
  assert.deepEqual(splitReply("**KM**: ប្រាសាទអង្គរវត្ត\n**EN:** Angkor Wat\n\nAt sunrise."), drafts);
});

test("ambiguous or incomplete text stays in the editor that received it", () => {
  for (const text of ["", "Hello", "English: Hi", "EN: Hi\nKM:", "EN: Hi\nKM: ខ្មែរ\nEN: Hello",
    "Title\nEN: Hi\nKM: ខ្មែរ", "EN: please write KM: here", "KM: ខ្មែរ\nkm: សួស្ដី"]) {
    assert.equal(splitReply(text), null);
  }
});
