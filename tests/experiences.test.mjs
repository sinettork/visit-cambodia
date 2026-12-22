import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { activities, quests } from "../src/data/experiences.ts";
import { sectionMetadata } from "../src/data/search-metadata.ts";
import { cambodiaDay, dailyCost, nextChoice, stayCost, styles, travelMatch, tripDays } from "../src/lib/experience-planner.ts";

test("each experience has bilingual metadata and a local thumbnail", () => {
  assert.equal(new Set(activities.map(a => a.slug)).size, 15);
  assert.equal(quests.length, 14);
  for (const activity of activities) {
    assert.ok(existsSync(new URL("../public" + activity.photo, import.meta.url)), activity.photo);
    for (const lang of ["km", "en"]) {
      const {title, description} = sectionMetadata("/experiences/" + activity.slug, lang);
      const pattern = lang === "km" ? /\p{Script=Khmer}/u : /[a-z]/i;
      assert.match(title, pattern);
      assert.match(description, pattern);
    }
  }
});

test("a majority decides the route, with morning as the tie-breaker", () => {
  for (const style of [0,1,2,3]) {
    const other = (style + 1) % 4;
    assert.equal(travelMatch([other,style,style]), style);
    assert.equal(travelMatch([style,other,(style + 2) % 4]), style);
  }
});

test("quiz totals include meals and transport every day but no room on departure night", () => {
  assert.deepEqual(styles.map(style => stayCost(style, 2)), [34, 65, 200]);
  assert.deepEqual(styles.map(style => stayCost(style, 4)), [76, 155, 490]);
});

test("trip estimates reserve one-off costs and count complete days only", () => {
  assert.deepEqual(styles.map(style => tripDays(500,50,dailyCost(style))),[21,10,3]);
  assert.equal(tripDays(50,60,30),0);
  assert.equal(tripDays(60,30,30),1);
  for (const invalid of [0, -10, NaN, Infinity]) assert.equal(tripDays(500,50,invalid),0);
});

test("surprise exhausts a cycle before repeating and skips the previous place at reset", () => {
  const choices = ["bayon","angkor","kampot"];
  assert.equal(nextChoice(choices, ["kampot","bayon"], 0.9), "angkor");
  assert.equal(nextChoice(choices, choices, 0.99), "angkor");
  assert.equal(nextChoice(["only"], ["only"]), "only");
});

test("the daily discovery changes at Cambodia midnight regardless of browser timezone", () => {
  const midnight = Date.parse("2026-12-22T00:00:00+07:00");
  assert.equal(cambodiaDay(midnight), cambodiaDay(midnight-1) + 1);
  assert.equal(cambodiaDay(midnight), cambodiaDay(midnight+86399999));
});
