// Run "node scripts/generate-icons.mjs" after changing public/favicon.svg.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const asset = name => new URL("../public/" + name, import.meta.url);
const logo = sharp(await readFile(asset("favicon.svg")), { density: 576 });
const png = size => logo.clone().resize(size).png().toBuffer();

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
