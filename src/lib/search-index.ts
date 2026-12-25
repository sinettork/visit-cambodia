export type SearchEntry = {
  kind: "place" | "province" | "partner" | "page";
  en: string;
  km?: string;
  slug?: string;
  type?: string;
  category?: string;
  province?: string;
  restricted?: boolean;
  // Internal fields only appear in the authenticated index or the current menu.
  id?: number;
  status?: string;
  attention?: string[];
  href?: string;
};

export type SearchFilters = {
  scope: "site" | "stays" | "admin" | "places" | "partners";
  type?: string;
  category?: string;
  province?: string;
  status?: string;
  attention?: string;
};

// Only strip Latin accent marks. Khmer dependent vowels are part of the spelling.
export function searchKey(value: string) {
  return value.normalize("NFD").toLowerCase().replace(/[\u0300-\u036f\u200b-\u200d\ufeff]/g, "")
    .replaceAll("កណ្តាល", "កណ្ដាល").replace(/[\s_’'-]+/g, " ").trim();
}

function keys(item: SearchEntry) {
  const names = [item.en, item.km, item.slug].filter((s): s is string => !!s).map(searchKey);
  if (item.km) names.push(searchKey(item.km.replace(/^(ខេត្ត|រាជធានី|ប្រាសាទ)/, "")));
  return [...new Set(names.filter(Boolean))];
}

function eligible(item: SearchEntry, filters: SearchFilters) {
  const { scope, province, type, category, status, attention } = filters;
  if (scope === "partners") return item.kind === "partner";
  if (scope === "admin") return true;
  if (item.kind === "province") {
    return scope !== "places" && !province && !category;
  }
  if (item.kind !== "place") return false;
  if (province && item.province !== province) return false;
  if (category && item.category !== category) return false;
  if (status && item.status !== status) return false;
  if (attention && !item.attention?.includes(attention)) return false;
  if (scope === "stays") return item.type === "accommodation" || (item.type === "attraction" && !item.restricted);
  return !type || item.type === type;
}

// Build once per loaded catalogue. The first character narrows prefix lookups,
// including the first keystroke. Equal scores preserve the catalogue's popularity order.
export function createSearchIndex(entries: SearchEntry[]) {
  const rows = entries.map(item => ({ item, names: keys(item) }));
  const buckets = new Map<string, typeof rows>();
  for (const row of rows) {
    for (const letter of new Set(row.names.map(name => name[0]))) {
      if (!buckets.has(letter)) buckets.set(letter, []);
      buckets.get(letter)!.push(row);
    }
  }
  return (text: string, filters: SearchFilters, limit = 6) => {
    const term = searchKey(text);
    if (!term || limit < 1) return [];
    const ranked: SearchEntry[][] = [[], [], [], []];
    for (const { item, names } of buckets.get(term[0]) ?? []) {
      if (!eligible(item, filters)) continue;
      if (names.includes(term)) ranked[0].push(item);
      else if (names.some(name => name.startsWith(term))) ranked[1].push(item);
    }
    if (term.length >= 2 && ranked[0].length + ranked[1].length < limit) {
      const compact = term.replaceAll(" ", "");
      for (const { item, names } of rows) {
        if (!eligible(item, filters) || names.some(name => name.startsWith(term))) continue;
        if (names.some(name => name.includes(" " + term))) ranked[2].push(item);
        else if (names.some(name => name.replaceAll(" ", "").includes(compact))) ranked[3].push(item);
      }
    }
    return ranked.flat().slice(0, limit);
  };
}

export function suggestionUrl(item: SearchEntry, filters: SearchFilters, lang: "km" | "en") {
  if (item.kind === "page") return item.href!;
  if (filters.scope === "admin" || filters.scope === "places" || filters.scope === "partners") {
    return "/admin/" + item.kind + "s/" + item.id;
  }
  if (filters.scope === "stays" || (item.kind === "province" && filters.type)) {
    const province = item.kind === "province" ? item.slug : item.province;
    if (province && (item.kind === "province" || item.type === "attraction")) {
      const params = new URLSearchParams({ type: filters.type || "accommodation", province });
      return "/" + lang + "/explore?" + params + (filters.scope === "stays" ? "#stay-plan" : "");
    }
  }
  return "/" + lang + (item.kind === "province" ? "/regions/" : "/destinations/") + encodeURIComponent(item.slug!);
}
