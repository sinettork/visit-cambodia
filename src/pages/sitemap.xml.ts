import type { APIRoute } from "astro";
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

export const GET: APIRoute = async () => {
  try {
    const db = getSupabase();
    const [provinces, places] = await Promise.all([
      allPages((from, to) => db.from("provinces")
        .select("slug,updated_at,guide:province_guides(updated_at)")
        .eq("publication_status", "published")
        .order("slug").range(from, to)),
      // Keep the directory order and the same public province join as Explore.
      allPages((from, to) => db.from("places")
        .select("slug,listing_type,updated_at,guide:place_guides(updated_at),province:provinces!places_province_id_fkey!inner(slug)")
        .eq("publication_status", "published")
        .order("views", { ascending: false }).order("slug").range(from, to)),
    ]);
    return new Response(buildSitemap(provinces, places), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Vercel-CDN-Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      },
    });
  } catch (error) {
    // Never replace the complete sitemap with a partial listing during an outage.
    console.error("Could not generate sitemap", error);
    return new Response("Sitemap temporarily unavailable", {
      status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }
};
