import { getSupabase } from "./supabase";
import { repairMojibake } from "./catalog";
import { restrictedTemples } from "../data/travel-essentials";
import bundledPhotos from "../data/destination-photos.json";
import type { SearchEntry } from "./search-index";
import { sharedLoad } from "./shared-load";

type Client = ReturnType<typeof getSupabase>;
const batchSize = 500;

// Read every page, including matches beyond the first admin table or PostgREST row limit.
async function allRows<T>(load: (from: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await load(rows.length, rows.length + batchSize - 1);
    if (error || !data) throw error ?? new Error("Search data unavailable");
    rows.push(...data);
    if (data.length < batchSize) return rows;
  }
}

const names = (row: { name_en: string; name_km: string; slug: string }) => ({
  en: row.name_en, km: repairMojibake(row.name_km), slug: row.slug,
});

// This loader deliberately has no session parameter. Never share staff records with visitors.
export async function publicCatalogue(): Promise<SearchEntry[]> {
  const db = getSupabase();
  const signal = AbortSignal.timeout(4_000);
  const [places, provinces] = await Promise.all([
    allRows((from, end) => db.from("places").select("name_en,name_km,slug,province_id,listing_type,category")
      .eq("publication_status", "published").order("views", { ascending: false }).order("id").range(from, end).abortSignal(signal)),
    allRows((from, end) => db.from("provinces").select("id,name_en,name_km,slug")
      .eq("publication_status", "published").order("id").range(from, end).abortSignal(signal)),
  ]);
  const regions = new Map(provinces.map(row => [row.id, row.slug]));
  const results: SearchEntry[] = [];
  for (const row of places) {
    const province = regions.get(row.province_id);
    if (!province) continue;
    results.push({ kind: "place", ...names(row), type: row.listing_type, category: row.category, province,
      ...(restrictedTemples.has(row.slug) && { restricted: true }) });
  }
  for (const row of provinces) results.push({ kind: "province", ...names(row) });
  return results;
}

// Both the homepage and search suggestions use only the anonymous, published catalogue.
export const loadPublicCatalogue = sharedLoad(publicCatalogue, 30_000, 2_000);

export async function staffCatalogue(db: Client, includePartners: boolean): Promise<SearchEntry[]> {
  const [places, provinces, partners] = await Promise.all([
    allRows((from, end) => db.from("places")
      .select("id,name_en,name_km,slug,province_id,listing_type,publication_status,image_url,image_alt_en,image_alt_km,lat,lng")
      .order("views", { ascending: false }).order("id").range(from, end)),
    allRows((from, end) => db.from("provinces").select("id,name_en,name_km,slug,publication_status").order("id").range(from, end)),
    includePartners ? allRows((from, end) => db.from("partners").select("id,name").order("id").range(from, end)) : [],
  ]);
  const results: SearchEntry[] = places.map(row => {
    const attention: string[] = [];
    if (!row.image_url && !Object.hasOwn(bundledPhotos, row.slug)) attention.push("no-photo");
    if (!row.image_url || !row.image_alt_en || !row.image_alt_km) attention.push("missing-image");
    if (row.lat == null || row.lng == null) attention.push("missing-coordinates");
    return { kind: "place", ...names(row), id: row.id, type: row.listing_type, status: row.publication_status,
      province: String(row.province_id), attention };
  });
  for (const row of provinces) results.push({ kind: "province", ...names(row), id: row.id, status: row.publication_status });
  for (const row of partners) results.push({ kind: "partner", en: row.name, id: row.id });
  return results;
}
