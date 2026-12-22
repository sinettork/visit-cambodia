import { createHash } from "node:crypto";
import { access, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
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
  const cards = {};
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
    // Avoid jumping from 1080 to the full original on laptop screens.
    const widths = [256, 480, 768, 1080, 1440, 1920].filter(w => w < width * 0.9);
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

    // AVIF for grids, where many photos may be requested together. The full
    // photo and WebP fallbacks retain their existing framing and quality.
    const avif = {};
    // 464px covers a third of the widest directory without fetching a tablet size.
    const cardWidths = [464, 640, 768, 1080].filter(w => w < width * 0.94);
    if (width <= 1080) cardWidths.push(width);
    for (const w of cardWidths) {
      const filename = key + "-" + w + "-q50.avif";
      const cached = await access(out + filename).then(() => true, () => false);
      if (!cached) {
        await sharp(bytes).resize({ width: w, withoutEnlargement: true })
          .avif({ quality: 50, effort: 4 }).toFile(out + filename);
      }
      avif[w] = "/images/responsive/" + filename;
    }
    cards["/images/" + file] = avif;
  }
  // Bound peak memory on small build workers.
  for (let i = 0; i < files.length; i += 3) await Promise.all(files.slice(i, i + 3).map(processFile));
  return { photos, cards };
}
