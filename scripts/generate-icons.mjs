// Run with Node 24 and Chrome after changing the wordmark or public/favicon.svg.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { nameParts } from "../src/lib/site.ts";

const asset = name => new URL("../public/" + name, import.meta.url);
const font = async weight => (await readFile(asset("fonts/HuaweiSans-" + weight + ".woff2"))).toString("base64");

// Render the navbar wordmark with the site's own fonts. Stack the two words
// inside the circular crop used in search.
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
async function wordmarks() {
  const page = await browser.newPage({ viewport: { width: 2048, height: 1024 } });
  await page.setContent(`<style>
    @font-face { font-family: Brand; font-weight: 400; src: url(data:font/woff2;base64,${await font("Regular")}); }
    @font-face { font-family: Brand; font-weight: 700; src: url(data:font/woff2;base64,${await font("Bold")}); }
    body { font: 256px/1 Brand; letter-spacing: -0.025em; text-align: center; }
    b { color: #c7000b; }
    .square b { display: block; }
  </style><div><b>${nameParts[0]}</b>${nameParts[1]}</div>`);
  await page.evaluate(() => document.fonts.ready);
  const mark = page.locator("div");
  const render = async () => sharp(await mark.screenshot()).trim().png().toBuffer();
  const horizontal = await render();
  await mark.evaluate(el => el.className = "square");
  return { horizontal, square: await render() };
}
const { horizontal, square } = await wordmarks().finally(() => browser.close());
// The compact, two-line wordmark is drawn on a 16px grid. Render at the
// target resolution to keep the narrow letter strokes distinct in tabs.
const tabMark = await readFile(asset("favicon.svg"));
function png(size) {
  if (size <= 32) return sharp(tabMark, { density: 72 * size / 16 }).png().toBuffer();
  const pad = Math.round(size * 0.09);
  const inner = size - 2 * pad;
  return sharp(square).resize(inner, inner, { fit: "contain", background: "white" })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "white" })
    .png().toBuffer();
}

// An ICO directory has a 6-byte header and a 16-byte entry per embedded PNG.
const sizes = [16, 32, 48, 96];
const images = await Promise.all(sizes.map(png));
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
images.forEach((image, index) => {
  const entry = 6 + index * 16;
  directory[entry] = directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(asset("favicon.ico"), Buffer.concat([directory, ...images]));
await writeFile(asset("apple-touch-icon.png"), await png(180));
await writeFile(asset("favicon.png"), await png(192));
await writeFile(asset("camboquest-logo.png"), await sharp(horizontal)
  .resize(1100, 300, { fit: "contain", background: "white" })
  .extend({ left: 50, right: 50, background: "white" }).png().toBuffer());
