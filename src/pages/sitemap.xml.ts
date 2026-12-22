import type { APIRoute } from "astro";
import { sharedLoad } from "../lib/shared-load";
import { buildSitemap } from "../lib/sitemap";
import { getSupabase } from "../lib/supabase";

async function allPages<T>(load: (from: number, to: number) => PromiseLike<{
  data: T[] | null;
  error: unknown;
}>) {
  const rows: T[] = [];
  const batch = 500;
  for (;;) {
    const { data, error } = await load(rows.length, rows.length + batch - 1);
    if (error || !data) throw error ?? new Error("Missing sitemap records");
    rows.push(...data);
    if (data.length < batch) return rows;
  }
}

const loadSitemap = sharedLoad(async () => {
  const db = getSupabase();
  const signal = AbortSignal.timeout(8_000);
  const [provinces, places] = await Promise.all([
    allPages((from, to) => db.from("provinces")
      .select("slug,updated_at,guide:province_guides(updated_at)")
      .eq("publication_status", "published")
      .order("slug").range(from, to).abortSignal(signal)),
    // Keep the directory order and the same public province join as Explore.
    allPages((from, to) => db.from("places")
      .select("slug,listing_type,updated_at,guide:place_guides(updated_at),province:provinces!places_province_id_fkey!inner(slug)")
      .eq("publication_status", "published")
      .order("views", { ascending: false }).order("slug").range(from, to).abortSignal(signal)),
  ]);
  return buildSitemap(provinces, places);
}, 60_000, 15_000);

export const GET: APIRoute = async () => {
  try {
    return new Response(await loadSitemap(), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Vercel-CDN-Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      },
    });
  } catch {
    // Never replace the complete sitemap with a partial listing during an outage.
    return new Response("Sitemap temporarily unavailable", {
      status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }
};
