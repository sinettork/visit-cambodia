import sharp from "sharp";

/** Start from the original on each pass. Keep the aspect ratio and avoid enlarging. */
export async function encodeWebp(input: Uint8Array, width: number, maxBytes = 280_000) {
  const source = sharp(input, { failOn: "warning", limitInputPixels: 40_000_000 }).rotate();
  for (const [scale, quality] of [[1, 81], [1, 71], [0.84, 68], [0.68, 65], [0.5, 62]]) {
    const output = await source.clone()
      .resize({ width: Math.round(width * scale), height: Math.round(1800 * scale), fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    if (output.data.length <= maxBytes) return output;
  }
  return null;
}
