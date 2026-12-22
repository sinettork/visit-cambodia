import test from "node:test";
import assert from "node:assert/strict";
import { campaignFields, campaignState, partnerFields, recordId } from "../src/lib/partnerships.ts";

test("only known private fields are saved and contact data is bounded", () => {
  const form = new URLSearchParams({ name: " Brand ", notes: "  ", id: "5", show_credit: "yes" });
  assert.deepEqual(partnerFields(form), {
    error: "", values: { name: "Brand", contact_name: null, contact_email: null, notes: null },
  });
  form.set("contact_email", "bad-address");
  assert.match(partnerFields(form).error, /email/);
  for (const raw of ["1x", "-1", "0", "1.5", "999999999999999999"]) assert.equal(recordId(raw), null);
});

test("credits require opt-in, a real calendar window, a destination and both names", () => {
  const parse = overrides => campaignFields(new URLSearchParams({
    title: "Travel", kind: "collaboration", status: "approved", show_credit: "yes",
    starts_on: "2028-02-29", ends_on: "2028-02-29", place_id: "1", credit_en: "Brand", credit_km: "ម៉ាក", ...overrides,
  }));
  assert.equal(parse({}).error, "");
  for (const invalid of [{ place_id: "" }, { credit_en: " " }, { credit_km: "" }, { kind: "toString" },
    { status: "active" }, { starts_on: "2026-02-29" }, { ends_on: "" }, { ends_on: "2028-02-28" }]) {
    assert.ok(parse(invalid).error);
  }
  const draft = parse({ status: "draft", show_credit: "", starts_on: "", ends_on: "", place_id: "" });
  assert.equal(draft.error, "");
  assert.equal(draft.values.show_credit, false);
  assert.equal(draft.values.place_id, null);
});

test("campaign stages include the last day of the booking", () => {
  const item = { status: "approved", starts_on: "2026-12-20", ends_on: "2026-12-22" };
  assert.equal(campaignState(item, "2026-12-19"), "Scheduled");
  assert.equal(campaignState(item, "2026-12-20"), "Active");
  assert.equal(campaignState(item, "2026-12-22"), "Active");
  assert.equal(campaignState(item, "2026-12-23"), "Ended");
  assert.equal(campaignState({ ...item, status: "paused" }, "2026-12-21"), "Paused");
});
