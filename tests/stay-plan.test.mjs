import assert from "node:assert/strict";
import test from "node:test";
import { bookingLink, cambodiaDay, nextDay, supportsStayDates, stayNights, validPreferences, validStay } from "../src/lib/stay-plan.ts";
import { stayOffers } from "../src/lib/partnerships.ts";

const today = "2028-02-27";
const plan = { checkin: "2028-02-28", checkout: "2028-03-01", adults: 4, rooms: 2 };

test("Cambodia nights and checkout limits work across leap days and local midnight", () => {
  assert.equal(cambodiaDay(new Date("2028-02-27T16:59:59Z")), "2028-02-27");
  assert.equal(cambodiaDay(new Date("2028-02-27T17:00:00Z")), "2028-02-28");
  assert.equal(nextDay("2028-02-28"), "2028-02-29");
  assert.equal(nextDay("2027-12-31"), "2028-01-01");
  assert.equal(stayNights(plan), 2);
  assert.equal(validStay(plan, today), true);
  assert.equal(validStay(plan, "2028-02-29"), false);
  for (const patch of [{ checkin: "2028-02-30" }, { checkout: plan.checkin }, { checkout: today },
    { checkin: "" }, { adults: 1 }, { rooms: 0 }, { rooms: 1.5 }, { adults: 17 }, { adults: "2" }]) {
    assert.equal(validStay({ ...plan, ...patch }, today), false);
  }
  const undated = { ...plan, checkin: "", checkout: "" };
  assert.equal(validPreferences(undated, today), true);
  assert.equal(validStay(undated, today), false);
  for (const invalid of [null, {}, "invalid", [], 4]) assert.equal(validPreferences(invalid, today), false);
});

test("only simple approved Booking.com Cambodia property URLs receive dates and occupancy", () => {
  const hotel = "https://www.booking.com/hotel/kh/example.en-gb.html";
  const affiliate = hotel + "?aid=123&label=test%2Bcase%20a";
  assert.ok(supportsStayDates(affiliate));
  const args = "checkin=2028-02-28&checkout=2028-03-01&group_adults=4&no_rooms=2";
  assert.equal(bookingLink(affiliate + "#map", plan, today), affiliate + "&" + args + "#map");
  assert.equal(bookingLink(hotel, plan, today), hotel + "?" + args);
  assert.equal(bookingLink(affiliate, plan, "2029-01-01"), affiliate);
  for (const url of ["https://www.agoda.com/hotel", "https://booking.com.example.com/hotel/kh/name.html",
    "https://www.booking.com/searchresults.html?aid=1", hotel + "?signature=123", hotel + "?checkin=2029-01-01",
    hotel + "?redirect=another", hotel + "?group_adults=5", "http://booking.com/hotel/kh/example.html"]) {
    assert.equal(supportsStayDates(url), false);
    assert.equal(bookingLink(url, plan, today), url);
  }
});

test("only distinct valid stay partners count toward the choice of booking site", () => {
  const offer = { kind: "affiliate", affiliate_program: "agoda.com", affiliate_action: "stay", affiliate_url: "https://agoda.com/first" };
  const other = { ...offer, affiliate_program: "trip.com", affiliate_url: "https://trip.com/stay" };
  assert.deepEqual(stayOffers([{ ...other, affiliate_action: "flight" }, { ...offer, kind: "sponsorship" },
    { ...offer, affiliate_url: "https://example.org" }]), []);
  assert.deepEqual(stayOffers([offer, { ...offer, affiliate_url: "https://agoda.com/second" }, other]).map(item => item.url),
    [offer.affiliate_url, other.affiliate_url]);
});
