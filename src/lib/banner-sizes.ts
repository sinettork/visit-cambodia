export const bannerSizes = {
  desktop: { label: "Homepage desktop", width: 1920, height: 900 },
  mobile: { label: "Homepage mobile", width: 1080, height: 1200 },
  guide: { label: "Province and place", width: 1740, height: 1200 },
} as const;

export type BannerFormat = "desktop" | "mobile";
export const formats: BannerFormat[] = ["desktop", "mobile"];
export const maxSlides = 8;

export function dimensions(format: keyof typeof bannerSizes) {
  const { width, height } = bannerSizes[format];
  return width + " × " + height + " px";
}

export function bannerPrefix(format: BannerFormat) {
  const { width, height } = bannerSizes[format];
  return "banner-" + width + "x" + height + "_";
}

export function isBannerFile(file: string, format: BannerFormat) {
  const prefix = bannerPrefix(format);
  return file.startsWith(prefix) && /^[a-z0-9-]{1,100}[.]webp$/.test(file.slice(prefix.length));
}
