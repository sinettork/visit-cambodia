import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { encodeWebp } from "../src/lib/webp.ts";

// Prepare static files once per build. No request-time image service or Storage
// transformations are needed, including on request-rendered pages.
export async function preparePhotos(publicDir) {
  const root = fileURLToPath(new URL("images/", publicDir));
  const out = root + "responsive/";
  await mkdir(out, { recursive: true });
  const photos = {};
  const files = ["angkor-wat-header.jpg"];
  for (const folder of ["travel", "food"]) {
    for (const name of await readdir(root + folder)) {
      if (/\.(webp|jpg)$/i.test(name) && !/-(tile|small)\.webp$/.test(name)) files.push(folder + "/" + name);
    }
  }

  async function processFile(file) {
    const bytes = await readFile(root + file);
    const key = createHash("sha256").update("photos-v1").update(bytes).digest("hex").slice(0, 16);
    const { width } = await sharp(bytes).metadata();
    const variants = {};
    const widths = [256, 480, 768, 1080].filter(w => w < width * 0.9);
    widths.push(width);
    for (const w of widths) {
      const filename = key + "-" + w + ".webp";
      let info = await sharp(out + filename).metadata().catch(() => null);
      if (!info) {
        const budget = w <= 480 ? 58_000 : w <= 768 ? 125_000 : 280_000;
        const original = w === width && file.endsWith(".webp") && bytes.length <= budget;
        const output = original ? { data: bytes, info: { width } } : await encodeWebp(bytes, w, budget);
        if (!output) throw new Error("Photo exceeds delivery budget: " + file);
        await writeFile(out + filename, output.data);
        info = output.info;
      }
      variants[info.width] = "/images/responsive/" + filename;
    }
    photos["/images/" + file] = variants;
  }
  // Bound peak memory on small build workers.
  for (let i = 0; i < files.length; i += 3) await Promise.all(files.slice(i, i + 3).map(processFile));
  return photos;
}
