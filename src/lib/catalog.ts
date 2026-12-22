import { getSupabase } from "./supabase";
import { destinationPhoto } from "./destinationPhotos";

export type Lang = "en" | "km";

export type Province = {
  id: number;
  slug: string;
  name_km: string;
  name_en: string;
  banner_image_url: string | null;
  banner_image_alt_en: string | null;
  banner_image_alt_km: string | null;
  banner_image_credit: string | null;
  publication_status: "draft" | "published" | "paused";
};

export type Place = {
  id: number;
  slug: string;
  province_id: number;
  listing_type: "attraction" | "accommodation" | "restaurant";
  business_type: string | null;
  publication_status: "draft" | "published" | "paused";
  category: string;
  name_km: string;
  name_en: string;
  summary_km: string | null;
  summary_en: string | null;
  image_url: string | null;
  image_alt_en: string | null;
  image_alt_km: string | null;
  image_credit: string | null;
  ticket_usd: number | null;
  ticket_status: "free" | "unknown" | "check" | null;
  ticket_url: string | null;
  ticket_provider: string | null;
  open_hours: string | null;
  access_km: string | null;
  access_en: string | null;
  source_urls: string[];
  lat: number | null;
  lng: number | null;
  views: number;
  province?: Province;
};

/** Repair text accidentally decoded as Latin-1 before entering the database. */
export function repairMojibake(value: string | null | undefined) {
  if (!value || !/[ÃÂâð]/.test(value) || [...value].some((character) => character.charCodeAt(0) > 255)) return value ?? "";
  let current = value;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const bytes = Uint8Array.from([...current].map((character) => character.charCodeAt(0)));
      const candidate = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (candidate === current || mojibakeScore(candidate) >= mojibakeScore(current)) break;
      current = candidate;
    } catch {
      break;
    }
  }
  return current;
}

function mojibakeScore(value: string) {
  return (value.match(/[ÃÂâð]/g) ?? []).length + (value.match(/�/g) ?? []).length * 4;
}

function repairRecord<T extends Record<string, unknown>>(record: T): T {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => {
    if (typeof value === "string" && key.endsWith("_km")) return [key, repairMojibake(value)];
    if (value && typeof value === "object" && !Array.isArray(value)) return [key, repairRecord(value as Record<string, unknown>)];
    return [key, value];
  })) as T;
}

export function pick<T extends { name_km: string; name_en: string }>(value: T, field: "name" | "summary", lang: Lang) {
  const key = lang === "km" ? `${field}_km` : `${field}_en`;
  return (value as Record<string, unknown>)[key] as string;
}

export function placeImage(place: Pick<Place, "slug" | "image_url" | "category">): string | null {
  return destinationPhoto(place)?.src ??
    (place.slug === "kampot-pepper-crab" ? "/images/food/kampot-pepper-crab.jpg" : null);
}

export async function getProvinces(): Promise<Province[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("provinces").select("*").order("name_en");
  if (error) throw error;
  return (data ?? []).map((item) => repairRecord(item as Record<string, unknown>)) as Province[];
}

export async function getPlaces(filters: {
  province?: string;
  category?: string;
  type?: Place["listing_type"];
  q?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<{ items: Place[]; total: number; page: number; pageSize: number }> {
  const supabase = getSupabase();
  const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));
  const page = Math.max(1, filters.page ?? 1);

  let query = supabase
    .from("places")
    .select("*, province:provinces!places_province_id_fkey!inner(*)", { count: "exact" })
    .eq("publication_status", "published")
    .order("views", { ascending: false });

  if (filters.province) query = query.eq("province.slug", filters.province);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.type) query = query.eq("listing_type", filters.type);
  if (filters.q?.trim()) {
    // Normalize and remove PostgREST filter syntax before building the ilike expression.
    const term = filters.q.normalize("NFC")
      .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 100);
    if (term) {
      query = query.or(`name_en.ilike.%${term}%,name_km.ilike.%${term}%,summary_en.ilike.%${term}%,summary_km.ilike.%${term}%`);
    }
  }

  const from = (page - 1) * pageSize;
  const { data, count, error, status } = await query.range(from, from + pageSize - 1);
  // A range past the final row can return 416 without the count needed for pagination.
  if (status === 416 && page > 1) return getPlaces({ ...filters, page: 1 });
  if (error) throw error;

  return {
    items: (data ?? []).map((item) => repairRecord(item as Record<string, unknown>)) as Place[],
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getPopular(limit = 6) {
  const result = await getPlaces({ page: 1, pageSize: limit });
  return result.items;
}

export async function getAllPlaces(filters: Omit<Parameters<typeof getPlaces>[0], "page" | "pageSize"> = {}) {
  const pageSize = 48;
  const first = await getPlaces({ ...filters, page: 1, pageSize });
  if (first.total <= first.items.length) return first.items;

  const totalPages = Math.ceil(first.total / pageSize);
  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getPlaces({ ...filters, page: index + 2, pageSize }),
    ),
  );

  return [first.items, ...rest.map((page) => page.items)].flat();
}

export async function getPlace(slug: string): Promise<Place | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("places")
    .select("*, province:provinces!places_province_id_fkey!inner(*)")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw error;
  return data ? repairRecord(data as Record<string, unknown>) as Place : null;
}

export async function getProvince(slug: string): Promise<Province | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("provinces").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? repairRecord(data as Record<string, unknown>) as Province : null;
}

export async function getProvinceGuide(slug: string): Promise<any> {
  const province = await getProvince(slug);
  if (!province) return null;
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("province_guides")
    .select("*")
    .eq("province_id", province.id)
    .maybeSingle();
  if (error) throw error;
  return data ? { ...province, ...repairRecord(data as Record<string, unknown>) } : {
    ...province,
    overview_km: `${province.name_km} — ស្វែងយល់ពីប្រវត្តិសាស្ត្រ វប្បធម៌ និងកន្លែងគួរទៅលេងក្នុងខេត្តនេះ។`,
    overview_en: `Explore the history, culture and places to visit in ${province.name_en}.`,
    attractions_km: "ស្វែងរកកន្លែងកម្សាន្តដែលបានរាយនៅខាងក្រោម។",
    attractions_en: "Browse the attractions listed below.",
    stay_guide_km: "ជ្រើសរើសកន្លែងស្នាក់នៅតាមផែនការធ្វើដំណើរ។",
    stay_guide_en: "Choose accommodation around your route.",
    food_guide_km: "សាកម្ហូបក្នុងតំបន់ និងបញ្ជាក់ព័ត៌មានមុនចេញដំណើរ។",
    food_guide_en: "Try local food and confirm current details before travelling.",
    story_km: null, story_en: null, history_km: null, history_en: null,
    culture_km: null, culture_en: null, travel_km: null, travel_en: null,
    source_urls: [],
  };
}

export async function getPlaceGuide(placeId: number): Promise<any> {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("place_guides").select("*").eq("place_id", placeId).maybeSingle();
  if (error) throw error;
  return data ? repairRecord(data as Record<string, unknown>) : data;
}

export async function getNearbyPlaces(place: Place, limit = 6) {
  const take = Math.max(1, Math.min(12, Math.floor(limit) || 6));
  const excludedSlug = place.slug;
  const toRad = (n: number) => (n * Math.PI) / 180;

  // When coordinates are absent, prefer the same province, but never recommend this place.
  if (place.lat == null || place.lng == null) {
    const local = place.province?.slug
      ? (await getPlaces({ province: place.province.slug, pageSize: Math.min(48, take + 12) })).items
      : [];
    const nearbyLocal = local.filter((item) => item.slug !== excludedSlug);
    if (nearbyLocal.length >= take) return nearbyLocal.slice(0, take);
    const popular = (await getPlaces({ pageSize: 48 })).items;
    const seen = new Set(nearbyLocal.map((item) => item.slug));
    return [...nearbyLocal, ...popular.filter((item) => item.slug !== excludedSlug && !seen.has(item.slug))].slice(0, take);
  }

  const lat = Number(place.lat);
  const lng = Number(place.lng);
  const latDelta = 300 / 111;
  const lngDelta = 300 / (111 * Math.max(0.2, Math.cos(toRad(lat))));
  const supabase = getSupabase();
  const { data, error } = await supabase.from("places")
    .select("*, province:provinces!places_province_id_fkey!inner(*)")
    .eq("publication_status", "published")
    .neq("slug", excludedSlug)
    .not("lat", "is", null)
    .not("lng", "is", null)
    .gte("lat", lat - latDelta).lte("lat", lat + latDelta)
    .gte("lng", lng - lngDelta).lte("lng", lng + lngDelta)
    .limit(120);
  if (error) throw error;

  const distance = (item: Place) => {
    if (item.lat == null || item.lng == null) return Number.POSITIVE_INFINITY;
    const pLat = Number(item.lat);
    const pLng = Number(item.lng);
    const a = Math.sin(toRad(pLat - lat) / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(pLat)) * Math.sin(toRad(pLng - lng) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  };
  const ranked = ((data ?? []).map((item) => repairRecord(item as Record<string, unknown>) as Place))
    .map((item) => ({ item, km: distance(item) }))
    .filter((entry) => entry.km <= 300)
    .sort((a, b) => a.km - b.km)
    .map((entry) => entry.item);
  if (ranked.length >= take) return ranked.slice(0, take);

  const popular = (await getPlaces({ pageSize: 48 })).items;
  const seen = new Set(ranked.map((item) => item.slug));
  return [...ranked, ...popular.filter((item) => item.slug !== excludedSlug && !seen.has(item.slug))].slice(0, take);
}
