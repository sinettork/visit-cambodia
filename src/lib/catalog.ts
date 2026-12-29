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
  province?: Pick<Province, "slug" | "name_en" | "name_km">;
};

export type PlaceListing = Pick<Place, "slug" | "name_en" | "name_km" | "listing_type" | "category"
  | "summary_en" | "summary_km" | "image_url" | "image_credit" | "image_alt_en" | "image_alt_km" | "province">;
type NearbyPlace = PlaceListing & Pick<Place, "lat" | "lng">;

const provinceFields = "slug,name_en,name_km";
const listingFields = "slug,name_en,name_km,listing_type,category,summary_en,summary_km,image_url,image_credit,image_alt_en,image_alt_km";
const provinceJoin = `province:provinces!places_province_id_fkey!inner(${provinceFields})` as const;
const listingSelect = `${listingFields},${provinceJoin}` as const;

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

// Some original summaries are also embedded in about text and highlights.
// Replace only the imported phrases so later edits and custom copy survive.
function repairImportedText(text: string) {
  return text
    .replace(/តម\uFFFD+កល់/g, "តម្កល់")
    .replace(/ដោយ\uFFFD+្រៃស្រោង/g, "ដោយព្រៃស្រោង")
    .replace("ចម្ការម្រេចកំពតសរីរាង្គលំដាប់ពិភពលោក ផ្តល់ការទស្សនាដោយឥតគិតថ្លៃ និងភ្លក់រសជាតិម្រេចគ្រប់ប្រភេទ។",
      "ចម្ការម្រេចកំពតដែលមានសួនសម្រាប់ដើរមើល និងកម្មវិធីភ្លក់ម្រេចជាមួយមគ្គុទ្ទេសក៍។")
    .replace("Pristine 4,000-year-old volcanic crater lake surrounded by sacred jungle and indigenous cultural trails.",
      "A forested crater lake near Banlung, cared for by the surrounding Indigenous communities.");
}

function repairRecord<T extends Record<string, unknown>>(record: T): T {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => {
    if (typeof value === "string" && /^(summary|about|highlights)_(en|km)$/.test(key)) {
      return [key, repairImportedText(key.endsWith("_km") ? repairMojibake(value) : value)];
    }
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

// Only anonymous, published records enter this short-lived shared cache.
let provinceList: { expires: number; data: ReturnType<typeof fetchProvinces> } | undefined;
async function fetchProvinces() {
  const { data, error } = await getSupabase().from("provinces").select(provinceFields).order("name_en");
  if (error) throw error;
  return data.map(repairRecord);
}

export function getProvinces() {
  if (!provinceList || provinceList.expires < Date.now()) {
    const data = fetchProvinces();
    provinceList = { data, expires: Date.now() + 60_000 };
    data.catch(() => { if (provinceList?.data === data) provinceList = undefined; });
  }
  return provinceList.data;
}

export async function getPlaces(filters: {
  province?: string;
  category?: string;
  type?: Place["listing_type"];
  q?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<{ items: PlaceListing[]; total: number; page: number; pageSize: number }> {
  const supabase = getSupabase();
  const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));
  const page = Math.max(1, filters.page ?? 1);

  let query = supabase
    .from("places")
    .select(listingSelect, { count: "exact" })
    .eq("publication_status", "published")
    // Use the sitemap's tie-breaker so equally viewed places stay on the same page.
    .order("views", { ascending: false }).order("slug");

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
    items: (data ?? []).map((item) => repairRecord(item as Record<string, unknown>)) as PlaceListing[],
    total: count ?? 0,
    page,
    pageSize,
  };
}

// Find a single landmark without downloading the whole map for a stay search.
export async function findStayLandmark(query: string) {
  const term = query.normalize("NFC").replace(/\s+/g, " ").trim();
  if (term.length > 100 || !/^[\p{L}\p{M}\p{N} '-]+$/u.test(term)) return null;
  const { data, error } = await getSupabase().from("places")
    .select(`slug,${provinceJoin}` as const)
    .eq("publication_status", "published").eq("listing_type", "attraction")
    .or(`slug.eq.${term.toLowerCase().replaceAll(" ", "-")},name_en.ilike.${term},name_km.ilike.${term}`)
    .limit(2);
  if (error || data?.length !== 1) return null;
  return repairRecord(data[0]);
}

// Map markers and trip printouts do not use photos, descriptions or ticket information.
export async function getTripPlaces() {
  const supabase = getSupabase();
  const load = (from: number) => supabase.from("places")
    .select(`slug,name_en,name_km,listing_type,lat,lng,${provinceJoin}` as const)
    .eq("publication_status", "published")
    .order("views", { ascending: false }).order("id")
    .range(from, from + 199);
  const { data, error } = await load(0);
  if (error) throw error;
  while (data.length && data.length % 200 === 0) {
    const next = await load(data.length);
    if (next.error) throw next.error;
    if (!next.data.length) break;
    data.push(...next.data);
  }
  return data.map(repairRecord) as Pick<Place, "slug" | "name_en" | "name_km" | "listing_type" | "lat" | "lng" | "province">[];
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

// During a rolling deployment, the public RPC may not be installed yet.
// Back off per instance rather than retrying on every catalogue visit.
let retryCreditsAt = 0;
export async function getDestinationCredits(slug: string) {
  if (Date.now() < retryCreditsAt) return [];
  const { data, error } = await getSupabase().rpc("destination_credits", { p_slug: slug })
    .abortSignal(AbortSignal.timeout(1500));
  if (error?.code === "PGRST202") retryCreditsAt = Date.now() + 60_000;
  return data ?? [];
}

// The booking step needs the public listing, without the long travel guide.
export async function getBookingListing(slug: string) {
  const { data, error } = await getSupabase()
    .from("places")
    .select(listingSelect)
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw error;
  return data ? repairRecord(data) : null;
}

export async function getPlace(slug: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("places")
    .select(`${listingSelect},lat,lng,access_en,access_km,ticket_status,ticket_usd,ticket_url,open_hours,guide:place_guides(about_en,about_km,history_en,history_km,highlights_en,highlights_km,visit_plan_en,visit_plan_km,tips_en,tips_km)` as const)
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw error;
  return data ? repairRecord(data) : null;
}

export async function getProvinceGuide(slug: string) {
  const { data, error } = await getSupabase()
    .from("provinces")
    .select(`${provinceFields},banner_image_url,banner_image_alt_km,banner_image_alt_en,banner_image_credit,
      guide:province_guides(overview_km,overview_en,story_km,story_en,history_km,history_en,culture_km,culture_en,travel_km,travel_en,attractions_en,attractions_km,stay_guide_en,stay_guide_km,food_guide_en,food_guide_km),
      places:places!places_province_id_fkey(${listingFields})` as const)
    .eq("slug", slug)
    .eq("places.publication_status", "published")
    .order("views", { referencedTable: "places", ascending: false })
    .order("slug", { referencedTable: "places" })
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { guide, places, ...province } = repairRecord(data);
  const parent = { slug, name_en: province.name_en, name_km: province.name_km };
  const listings = places.map(item => ({ ...repairRecord(item), province: parent })) as PlaceListing[];
  return { ...province, ...guide, listings };
}

export async function getNearbyPlaces(place: Pick<Place, "lat" | "lng" | "slug">, limit = 6) {
  const take = Math.max(1, Math.min(12, Math.floor(limit) || 6));
  const excludedSlug = place.slug;
  const toRad = (n: number) => (n * Math.PI) / 180;

  if (place.lat == null || place.lng == null) return [];
  const lat = Number(place.lat);
  const lng = Number(place.lng);
  const latDelta = 300 / 111;
  const lngDelta = 300 / (111 * Math.max(0.2, Math.cos(toRad(lat))));
  const supabase = getSupabase();
  const { data, error } = await supabase.from("places")
    .select(`${listingSelect},lat,lng` as const)
    .eq("publication_status", "published")
    .neq("slug", excludedSlug)
    .not("lat", "is", null)
    .not("lng", "is", null)
    .gte("lat", lat - latDelta).lte("lat", lat + latDelta)
    .gte("lng", lng - lngDelta).lte("lng", lng + lngDelta)
    .limit(120);
  if (error) throw error;

  const distance = (item: NearbyPlace) => {
    if (item.lat == null || item.lng == null) return Number.POSITIVE_INFINITY;
    const pLat = Number(item.lat);
    const pLng = Number(item.lng);
    const a = Math.sin(toRad(pLat - lat) / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(pLat)) * Math.sin(toRad(pLng - lng) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  };
  const ranked = ((data ?? []).map((item) => repairRecord(item as Record<string, unknown>) as NearbyPlace))
    .map((item) => ({ item, km: distance(item) }))
    .filter((entry) => entry.km <= 300)
    .sort((a, b) => a.km - b.km)
    .map((entry) => entry.item);
  return ranked.slice(0, take);
}
