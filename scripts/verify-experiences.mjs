// Run after astro build. The browser gets only the built files and never contacts a live service.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const base = "http://localhost:4321";
const profiles = [
  { width: 1366, height: 768, lang: "en" }, { width: 1280, height: 800, lang: "km" },
  { width: 375, height: 667, lang: "en" }, { width: 360, height: 740, lang: "km" },
];

async function run({ width, height, lang }) {
  const mobile = width < 600;
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: lang === "km" ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", request => {
    const url = new URL(request.request().url());
    if (url.origin !== base) return request.fulfill({ contentType: "application/javascript", body: "" });
    const path = url.pathname;
    if (!/^\/[\w./-]+$/.test(path) || path.includes("..")) return request.abort();
    const file = "dist/client" + path + (path.includes(".") ? "" : "/index.html");
    if (!existsSync(file)) {
      errors.push("Missing " + file);
      return request.fulfill({ status: 404, body: "" });
    }
    return request.fulfill({ path: file });
  });
  // Inspect playback without a microphone or changing system volume.
  await page.addInitScript(withShare => {
    // Never launch a real share sheet or write to the user's clipboard.
    Object.defineProperties(navigator, {
      canShare: { value: data => withShare && data.files?.[0]?.type === "image/jpeg" },
      share: { value: withShare ? async data => { window.sentFile = data.files[0].name; } : undefined },
      clipboard: { value: { writeText: async url => { window.copiedLink = url; } } },
    });
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args);
        this.muted = true;
        window.lastAudio = this;
      }
    };
  }, mobile);
  const url = base + "/" + lang + "/experiences";
  const one = selector => page.locator(selector).first();
  const click = async selector => mobile ? one(selector).tap() : one(selector).click();
  const visible = async selector => one(selector).waitFor({ state: "visible" });
  const go = async slug => {
    const response = await page.goto(url + (slug ? "/" + slug : ""));
    assert.equal(response.status(), 200, slug);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("main h1").count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), slug + " page overflow");
  };
  const checkStamp = async () => visible("[data-stamp]");
  const switchLanguage = async (locale, slug) => {
    await click(mobile ? "#site-mobile-menu" : ".language-menu summary");
    await click("header a[hreflang=" + locale + "]:visible");
    await page.waitForURL(base + "/" + locale + "/experiences/" + slug);
  };
  try {
    await go("");
    await click("[data-group=practice]");
    assert.equal(await page.locator("[data-topic]:visible").count(), 4);
    const other = lang === "en" ? "km" : "en";
    assert.equal(await one("header a[hreflang=" + other + "]").evaluate(a => a.hash), "#practice");
    await click("[data-item=first-day]");
    await page.waitForURL(url + "/first-day#practice");
    await click("[data-return-group]");
    await page.waitForURL(url + "#practice");
    assert.equal(await page.locator("[data-topic]:visible").count(), 4);
    const labelHeights = await page.locator("[data-group] span").evaluateAll(spans =>
      spans.map(span => span.getBoundingClientRect().height));
    assert.equal(new Set(labelHeights).size, 1, "All filter labels should have the same line height");
    if (mobile) await page.waitForFunction(() => {
      const heading = document.querySelector(".experience-nav h2").getBoundingClientRect();
      return heading.top >= document.querySelector("header").getBoundingClientRect().bottom && heading.bottom < innerHeight;
    });
    await page.reload();
    assert.equal(await page.locator("[data-topic]:visible").count(), 4);
    if (mobile) {
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      await visible(".back-to-top");
      assert.equal(await page.locator("header .back-to-top").count(), 0);
      const button = await one(".back-to-top").boundingBox();
      assert.ok(button.width >= 44 && button.height >= 44 && button.x > width / 2 && button.y > height / 2);
      await click(".back-to-top");
      await page.waitForFunction(() => scrollY === 0);
      await one(".back-to-top").waitFor({ state: "hidden" });
      assert.equal(page.url(), url + "#practice");
      assert.equal(await page.locator("[data-topic]:visible").count(), 4);
    }
    await click("[data-group=all]");
    assert.equal(await page.locator("[data-topic]:visible").count(), 12);
    await go("travel-style");
    for (let i = 0; i < 4; i++) await click("[data-step]:visible [data-vote]");
    await switchLanguage(other, "travel-style");
    assert.match(await one("[data-step]:visible [data-vote]").innerText(), /\$34\b/);
    await switchLanguage(lang, "travel-style");
    await click("[data-step]:visible [data-vote]");
    await visible("[data-result]:visible");
    assert.match(await one("[data-estimate]:visible").innerText(), /\$34\b/);
    await click("[data-result]:visible [data-adjust]");
    await click("[data-step]:visible [data-vote]:last-child");
    assert.match(await one("[data-step]:visible [data-vote]:last-child").innerText(), /\$490\b/);
    await click("[data-step]:visible [data-vote]:last-child");
    assert.equal(await page.locator("[data-result] li:visible").count(), 4);
    await click("[data-result]:visible [data-copy]");
    const trip = await page.evaluate(() => window.copiedLink);
    assert.ok(trip.endsWith("https://www.camboquest.site/" + lang + "/destinations/angkor-wat"));
    assert.match(trip, /^4\. /m);
    await go("passport");
    await page.goBack();
    await visible("[data-result=angkor-wat]");
    assert.match(await one("[data-estimate]:visible").innerText(), /\$490\b/);
    await click("[data-result]:visible [data-favorite]");
    await visible("[data-favorite][aria-pressed=true]");
    await checkStamp();
    await click("[data-result]:visible [data-reset]");
    assert.equal(await one("[data-stamp]").isVisible(), false);
    await page.reload();
    await visible("[data-step]:first-child");

    for (const [slug, steps] of [["first-day",5], ["riel",3], ["etiquette",4]]) {
      await go(slug);
      if (slug === "first-day") {
        await click("[value='0.75']");
        await click("[data-preview] button:visible");
        await page.waitForFunction(() => window.lastAudio?.playbackRate === .75 && !window.lastAudio.paused);
      }
      await click("[data-step]:visible .quest-choice:not([data-right])");
      await page.reload();
      await visible("[data-retry]");
      assert.equal(await page.locator("[data-step]:visible .quest-choice:disabled").count(), 1);
      for (let step=0; step<steps; step++) {
        await click("[data-step]:visible [data-right]");
        if (step === 0) await page.reload();
        await visible("[data-next]");
        if (slug === "first-day") {
          await click("[data-player] button");
          await visible("[data-playing]");
        }
        await click("[data-continue]");
      }
      await visible("[data-finish]");
      await checkStamp();
      await click("[data-restart]");
      await visible("[data-step]:first-child");
      assert.equal(await one("[data-stamp]").isVisible(), false);
    }

    await go("sounds");
    for (let i=1; i<=3; i++) {
      await click(".quest-choice:nth-child("+i+")");
      await page.waitForFunction(() => window.lastAudio.currentTime > .02 && !window.lastAudio.paused);
    }
    await click(".quest-choice:nth-child(3)");
    assert.ok(await page.evaluate(() => window.lastAudio.paused));
    await click(".quest-choice:nth-child(3)");
    await page.waitForFunction(() => !window.lastAudio.paused);
    await click("[data-share-story]");
    await visible("#share-story");
    assert.ok(await page.evaluate(() => window.lastAudio.paused));
    await page.keyboard.press("Escape");
    await click(".quest-choice:nth-child(3)");
    await page.evaluate(() => { window.lastAudio.playbackRate = 8; });
    await checkStamp();

    await go("surprise");
    assert.equal(await one("[data-stamp]").isVisible(), false);
    const original = await one("article:visible h2").innerText();
    await click("[data-again]:visible");
    assert.notEqual(await one("article:visible h2").innerText(), original);
    await click("[data-previous]:visible");
    assert.equal(await one("article:visible h2").innerText(), original);
    assert.equal(await page.locator("[data-previous]:visible").count(), 0);
    const pick = await one("article:visible").getAttribute("data-id");
    await click("[data-share-story]");
    await click("#share-story [data-link]");
    assert.equal(await page.evaluate(() => window.copiedLink),
      "https://www.camboquest.site/" + lang + "/experiences/surprise#place=" + pick);
    await go("");
    await go("surprise#place=" + pick);
    assert.equal(await one("article:visible h2").innerText(), original);
    await click("[data-again]:visible");
    assert.notEqual(await one("article:visible h2").innerText(), original);
    await go("today");
    assert.equal(await one("[data-stamp]").isVisible(), false);
    await click("article:visible summary");
    await checkStamp();
    await go("angkor");
    for (let i=1; i<=3; i++) {
      await click(".carving button:nth-of-type("+i+")");
      await visible("[data-clue]:visible");
      await click("[data-wide]");
    }
    await checkStamp();
    await go("local-stories");
    await click("main .filter-bar button:last-child");
    await visible("main article:last-of-type");
    await go("taste");
    for (let i=1; i<=4; i++) {
      await click(".quest-photos button:nth-child("+i+")");
      await visible("[data-track]:visible h3[lang=km]");
      await click("[data-player] button");
      await visible("[data-playing]");
      await click("[data-other]");
    }
    await go("seasons");
    await click(".season-labels button:last-child");
    assert.equal(await one("[data-season]").inputValue(), "0");
    await one("[data-season]").press("End");
    assert.equal(await one("[data-season]").inputValue(), "100");
    await go("budget");
    const amount = one(".funds input");
    await amount.fill("0");
    await visible("[data-invalid]");
    await amount.fill("550");
    assert.equal(await one("[data-days]").innerText(), "23");
    await click("[data-share-story]");
    const preview = one("#share-story img");
    await preview.waitFor({ state: "visible" });
    await preview.evaluate(img => img.decode());
    assert.deepEqual(await preview.evaluate(img => [img.naturalWidth, img.naturalHeight]), [1080, 1920]);
    assert.doesNotMatch(await preview.getAttribute("alt"), /23|550|500|\$/);
    await click("#share-story input");
    await page.waitForFunction(() => document.querySelector("#share-story img").alt.includes("23"));
    assert.doesNotMatch(await preview.getAttribute("alt"), /550|500|\$/);
    assert.ok(await one("#share-story").evaluate(d => d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth));
    await click("[data-link]");
    assert.equal(await page.evaluate(() => window.copiedLink), "https://www.camboquest.site/"+lang+"/experiences/budget");
    assert.equal(await one("[data-send]").isVisible(), mobile);
    if (mobile) {
      await click("[data-send]");
      assert.equal(await page.evaluate(() => window.sentFile), "CamboQuest-budget.jpg");
    }
    const story = page.waitForEvent("download");
    await click("[data-save]");
    assert.equal((await story).suggestedFilename(), "CamboQuest-budget.jpg");
    await page.keyboard.press("Escape");
    await one("#share-story").waitFor({ state: "hidden" });
    await go("after-angkor");
    if (await page.evaluate(() => CSS.supports("(appearance: base-select) and selector(::picker(select))"))) {
      await click(".trip-controls label:nth-child(2) select");
      const picker = one("[data-after] select:open");
      assert.equal(await picker.evaluate(s => getComputedStyle(s).appearance), "base-select");
      assert.ok(await picker.evaluate(s => [...s.options].every(o => {
        const rect = o.getBoundingClientRect();
        return rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth;
      })), "Trip options must fit the screen and be easy to tap");
      await page.keyboard.press("Escape");
      await picker.waitFor({ state: "hidden" });
    }
    await one("[data-after] select").selectOption("1");
    await visible("[data-warning]");
    await click("[data-extend]");
    await visible("section[data-days='3']");
    await go("krama");
    await click("fieldset button:nth-child(2)");
    await one("[type=text][maxlength]").fill(lang === "en" ? "Dara" : "ដារ៉ា");
    const download = page.waitForEvent("download");
    await click("[data-download]");
    assert.equal((await download).suggestedFilename(), "CamboQuest-krama.png");
    await go("passport");
    assert.equal(await one("[data-total]").innerText(), "14");
    await visible("[data-complete]");
    await click("[data-share-story]");
    await preview.waitFor({ state: "visible" });
    assert.match(await preview.getAttribute("alt"), /14 \/ 14/);
    assert.deepEqual(errors, []);
    console.log("PASS",lang,width+"x"+height,"all 15 experiences");
  } catch (e) {
    console.error("Failed at",page.url(),width,errors);
    throw e;
  } finally {
    await context.close();
  }
}
try {
  for (const profile of profiles) await run(profile);
} finally {
  await browser.close();
}
