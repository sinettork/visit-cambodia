declare const __TRAVEL_PHOTOS__: Record<string, Record<number, string>>;
declare const __CARD_PHOTOS__: Record<string, Record<number, string>>;

function photoWidths(variants: Record<number, string>, maxWidth: number) {
  return Object.keys(variants).map(Number).filter(w => w <= maxWidth);
}

function sourceSet(variants: Record<number, string>, widths: number[]) {
  return widths.map(w => variants[w] + " " + w + "w").join(", ");
}

export function cardSource(src: string, maxWidth: number) {
  const variants = __CARD_PHOTOS__[src];
  if (!variants) return;
  const widths = photoWidths(variants, maxWidth);
  if (widths.length) return sourceSet(variants, widths);
}

export function responsivePhoto(src: string, sizes: string, maxWidth = Infinity) {
  const variants = __TRAVEL_PHOTOS__[src.replace(/-small\.webp$/, ".webp")];
  if (variants) {
    const widths = photoWidths(variants, maxWidth);
    const fallback = widths.at(-1);
    if (fallback) return {
      "data-photo": src,
      src: variants[fallback],
      srcset: sourceSet(variants, widths),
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
