import type { APIRoute } from "astro";
import { buildSitemap } from "../lib/sitemap";
import { getSupabase } from "../lib/supabase";

// Use the same anonymous access and inner province join as public place pages.
async function publishedSlugs(db: ReturnType<typeof getSupabase>, table: "provinces" | "places") {
  const slugs: string[] = [];
  const batch = 500;
  for (;;) {
    const query = table === "places"
      ? db.from("places").select("slug,provinces!places_province_id_fkey!inner(slug)")
      : db.from("provinces").select("slug");
    const { data, error } = await query.eq("publication_status", "published")
      .order("slug").range(slugs.length, slugs.length + batch - 1);
    if (error) throw error;
    slugs.push(...data.map(row => row.slug));
    if (data.length < batch) return slugs;
  }
}

export const GET: APIRoute = async () => {
  try {
    const db = getSupabase();
    const [provinces, places] = await Promise.all([
      publishedSlugs(db, "provinces"),
      publishedSlugs(db, "places"),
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
