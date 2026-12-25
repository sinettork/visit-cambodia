import type { APIRoute } from "astro";
import { publicCatalogue } from "../../lib/search-catalogue";
import { sharedLoad } from "../../lib/shared-load";

// Share only the anonymous index. Keystrokes stay in the browser.
const load = sharedLoad(publicCatalogue, 30_000, 2_000);

export const GET: APIRoute = async () => {
  try {
    return Response.json(await load(), { headers: {
      "Cache-Control": "public, max-age=30",
      "X-Robots-Tag": "noindex",
    } });
  } catch {
    return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};
