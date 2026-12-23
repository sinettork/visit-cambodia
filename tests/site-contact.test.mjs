import assert from "node:assert/strict";
import test from "node:test";
import { publicAddress, correctionLink } from "../src/lib/site-contact.ts";

test("public contact accepts one simple mailbox and disallows mail headers", () => {
  assert.equal(publicAddress(" hi.there+travel@site.example "), "hi.there+travel@site.example");
  for (const input of [null, "", "bad@local", "a@b.net,c@b.net", "a@b.net?subject=evil",
    "a%0Ab@site.com", "a@b.net\nbcc:bad", ".a@site.com", "a".repeat(65) + "@site.net"]) {
    assert.equal(publicAddress(input), null);
  }
});

test("correction links only carry a localized guide path, never free text or search parameters", () => {
  const link = guide => new URL(correctionLink("hello@example.org", "km", guide));
  const guide = "/km/destinations/angkor-wat";
  assert.ok(link(guide).searchParams.get("subject").endsWith(guide));
  for (const input of ["//example.org", guide + "?x=a", guide + "\r\nbcc:bad", "/en/saved", "/admin"]) {
    assert.equal(link(input).href, link(null).href);
  }
});
