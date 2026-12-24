import test from "node:test";
import assert from "node:assert/strict";
import { affiliateOffer, affiliatePrograms, campaignFields, campaignState, partnerFields, partnerLogoUrl, recordId } from "../src/lib/partnerships.ts";

test("partner artwork uses only a known domain and the public Logo API client ID", () => {
  for (const domain of Object.keys(affiliatePrograms)) {
    for (const variant of ["icon", "logo"]) {
      const url = new URL(partnerLogoUrl(domain, " my-public-id ", variant));
      assert.equal(url.origin, "https://cdn.brandfetch.io");
      assert.ok(url.pathname.startsWith("/domain/" + domain + "/"));
      assert.ok(url.pathname.endsWith("/fallback/404/" + variant + ".webp"));
      assert.deepEqual([...url.searchParams], [["c", "my-public-id"]]);
    }
  }
  for (const unknown of [null, "constructor", "unknown.com", "booking.com/example?aid=123"]) {
    assert.equal(partnerLogoUrl(unknown, "public-id", "icon"), undefined);
  }
  for (const missing of [undefined, "", "  "]) assert.equal(partnerLogoUrl("booking.com", missing, "logo"), undefined);
});

test("only known private fields are saved and contact data is bounded", () => {
  const form = new URLSearchParams({ name: " Brand ", notes: "  ", id: "5", show_credit: "yes" });
  assert.deepEqual(partnerFields(form), {
    error: "", values: { name: "Brand", contact_name: null, contact_email: null, notes: null, affiliate_program: null, affiliate_status: "prospect" },
  });
  form.set("contact_email", "bad-address");
  assert.match(partnerFields(form).error, /email/);
  for (const raw of ["1x", "-1", "0", "1.5", "999999999999999999"]) assert.equal(recordId(raw), null);
});

test("an affiliate draft can be prepared before approval and never takes a program from the campaign form", () => {
  for (const invalid of [{affiliate_program: "constructor"}, {affiliate_status: "approved"},
    {affiliate_program: "klook.com", affiliate_status: "active"}]) {
    assert.ok(partnerFields(new URLSearchParams({name: "Brand", ...invalid})).error);
  }
  const partner = { affiliate_program: "agoda.com", affiliate_status: "applied" };
  const form = new URLSearchParams({ title: "Internal", kind: "affiliate", status: "draft", affiliate_program: "trip.com", affiliate_action: "stay" });
  assert.equal(campaignFields(form, partner).error, "");
  assert.equal(campaignFields(form, partner).values.affiliate_program, "agoda.com");
  assert.equal(affiliateOffer(campaignFields(form, partner).values), null);
  assert.ok(campaignFields(form).error);
  for (const [key, value] of Object.entries({starts_on: "2027-01-01", ends_on: "2027-01-31", status: "approved",
    show_credit: "yes", place_id: "1"})) form.set(key, value);
  assert.match(campaignFields(form, partner).error, /tracking link/);
  form.set("affiliate_url", "https://agoda.com/hotel?cid=123");
  assert.match(campaignFields(form, partner).error, /application/);
  form.set("kind", "collaboration");
  const { values } = campaignFields(form, partner);
  assert.equal(values.affiliate_url, null);
  assert.equal(values.affiliate_action, null);
  assert.equal(values.affiliate_program, null);
});

test("only approved program domains and supported booking options reach the guide", () => {
  for (const [domain, program] of Object.entries(affiliatePrograms)) {
    const partner = { affiliate_program: domain, affiliate_status: "approved" };
    const form = new URLSearchParams({ title: "Internal", kind: "affiliate", status: "approved", starts_on: "2027-01-01",
      ends_on: "2027-01-31", place_id: "1", show_credit: "yes", credit_en: "Ignore me" });
    for (const action of program.actions) {
      const url = "https://www." + domain + "/hotel?cid=123&sub=A%2BB";
      form.set("affiliate_url", url);
      form.set("affiliate_action", action);
      const { values, error } = campaignFields(form, partner);
      assert.equal(error, "");
      assert.equal(values.credit_en, program.name);
      const offer = affiliateOffer(values);
      assert.equal(offer.url, url);
      assert.match(offer.label.km, /[ក-៿]/);
      assert.ok(offer.label.en);
      for (const invalid of ["http://" + domain + "/", "https://" + domain + ".example.com/",
        "https://" + domain + "@example.com/", "javascript:alert(1)", "https://example.com/",
        "https://" + domain + ":999/", "https://" + domain + "/a\\b", "https://" + domain + "/a b",
        "https://" + domain + "/" + "x".repeat(2048)]) {
        form.set("affiliate_url", invalid);
        assert.ok(campaignFields(form, partner).error);
        assert.equal(affiliateOffer({ ...values, affiliate_url: invalid }), null);
      }
    }
    form.set("affiliate_url", "https://" + domain + "/booking");
    form.set("affiliate_action", "unknown");
    assert.match(campaignFields(form, partner).error, /option/);
  }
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
