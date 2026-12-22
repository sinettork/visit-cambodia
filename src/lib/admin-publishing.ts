export function isSafeImageReference(value: string) {
  const imageUrl = value.trim();
  if (imageUrl.startsWith("/images/") && !imageUrl.includes("..")) return true;
  try {
    return new URL(imageUrl).protocol === "https:";
  } catch {
    return false;
  }
}

export function parseSourceUrls(value: unknown) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter((item) => {
      try {
        const url = new URL(item);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    });
}

export function missingPlacePublishFields(value: {
  name_en: string;
  name_km: string;
  summary_en: string;
  summary_km: string;
  image_url: string | null;
  image_alt_en: string | null;
  image_alt_km: string | null;
  source_urls: string[];
}) {
  const missing: string[] = [];
  if (!value.name_en.trim()) missing.push("name_en");
  if (!value.name_km.trim()) missing.push("name_km");
  if (!value.summary_en.trim()) missing.push("summary_en");
  if (!value.summary_km.trim()) missing.push("summary_km");
  if (!value.image_url || !isSafeImageReference(value.image_url)) missing.push("image_url");
  if (!value.image_alt_en?.trim()) missing.push("image_alt_en");
  if (!value.image_alt_km?.trim()) missing.push("image_alt_km");
  if (value.source_urls.length === 0) missing.push("source_urls");
  return missing;
}

export function missingProvincePublishFields(value: {
  name_en: string;
  name_km: string;
  banner_image_url: string | null;
  banner_image_alt_en: string | null;
  banner_image_alt_km: string | null;
  guide: Record<string, unknown>;
  source_urls: string[];
}) {
  const missing: string[] = [];
  if (!value.name_en.trim()) missing.push("name_en");
  if (!value.name_km.trim()) missing.push("name_km");
  if (!value.banner_image_url || !isSafeImageReference(value.banner_image_url)) missing.push("banner_image_url");
  if (!value.banner_image_alt_en?.trim()) missing.push("banner_image_alt_en");
  if (!value.banner_image_alt_km?.trim()) missing.push("banner_image_alt_km");
  for (const field of ["overview_en", "overview_km", "attractions_en", "attractions_km", "stay_guide_en", "stay_guide_km", "food_guide_en", "food_guide_km"]) {
    const text = value.guide[field];
    if (typeof text !== "string" || !text.trim()) missing.push(field);
  }
  if (value.source_urls.length === 0) missing.push("source_urls");
  return missing;
}
