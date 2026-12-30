import type { APIRoute } from "astro";
import { loadPublicCatalogue } from "../../lib/search-catalogue";

export const GET: APIRoute = async () => {
  try {
    return Response.json(await loadPublicCatalogue(), { headers: {
      "Cache-Control": "public, max-age=30",
      "X-Robots-Tag": "noindex",
    } });
  } catch {
    return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};
