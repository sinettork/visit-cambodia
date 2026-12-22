export const searchMaxLength = 100;

export function isCatalogueSlug(value: string) {
  return value.length <= 180 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function readExploreFilters(params: URLSearchParams, categories: object) {
  const names = ["q", "category", "province", "type", "page"];
  if (names.some(name => params.getAll(name).length > 1 ||
      (params.get(name)?.length ?? 0) > (name === "q" ? searchMaxLength : 180))) return null;
  const q = params.get("q")?.normalize("NFC").trim() ?? "";
  const province = params.get("province")?.trim() ?? "";
  const category = params.get("category")?.trim() ?? "";
  const rawType = params.get("type")?.trim() ?? "";
  const rawPage = params.get("page") || "1";
  if (q.length > searchMaxLength || (province && !isCatalogueSlug(province)) ||
      (category && !Object.hasOwn(categories, category)) || !/^[1-9]\d{0,3}$/.test(rawPage)) return null;
  const type = (["attraction", "accommodation", "restaurant"] as const).find(item => item === rawType);
  if (rawType && !type) return null;
  return { q, province, category, type, page: Number(rawPage) };
}

// DataEF's Cambodia Geographical List uses Kratié, Takéo and កណ្តាល.
// Keep Khmer vowels and diacritics when folding Latin accents.
function provinceKey(name: string) {
  return name.normalize("NFD").toLowerCase()
    .replace(/[\u0300-\u036f\u200b\s_-]/g, "")
    .replace(/^ខេត្ត|^រាជធានី|province$/g, "")
    .replace("កណ្តាល", "កណ្ដាល");
}

export function matchProvince<T extends { name_en: string; name_km: string; slug: string }>(
  provinces: T[], query: string,
) {
  const key = provinceKey(query);
  if (!key) return;
  return provinces.find(({ name_en, name_km, slug }) =>
    [name_en, name_km, slug].some(name => provinceKey(name) === key)
  );
}

export function buildExploreUrl(lang: "en" | "km", params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return `/${lang}/explore${query ? `?${query}` : ""}`;
}
