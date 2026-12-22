declare const __TRAVEL_PHOTOS__: Record<string, Record<number, string>>;

export function responsivePhoto(src: string, sizes: string, maxWidth = Infinity) {
  const variants = __TRAVEL_PHOTOS__[src.replace(/-small\.webp$/, ".webp")];
  if (variants) {
    const widths = Object.keys(variants).map(Number).filter(w => w <= maxWidth);
    const fallback = widths.at(-1);
    if (fallback) return {
      "data-photo": src,
      src: variants[fallback],
      srcset: widths.map(w => variants[w] + " " + w + "w").join(", "),
      sizes,
    };
  }
  // Only new uploads explicitly marked with their dimensions have a sibling thumbnail.
  const match = src.match(/^(https:\/\/[^/]+\/storage\/v1\/object\/public\/admin-media\/)([^/]+)-w(\d+)\.webp$/);
  if (match) {
    const thumb = match[1] + "thumbs/" + match[2] + ".webp";
    if (maxWidth <= 768) return { src: thumb };
    return { src, srcset: thumb + " 640w, " + src + " " + match[3] + "w", sizes };
  }
  return { src };
}
