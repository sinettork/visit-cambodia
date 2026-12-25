import type { APIRoute } from "astro";
import { getAdminContext, isAdminRole } from "../../../lib/admin";
import { staffCatalogue } from "../../../lib/search-catalogue";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

export const GET: APIRoute = async ({ request, cookies }) => {
  try {
    const { admin, user, supabase } = await getAdminContext(request, cookies);
    if (!admin || !user) return Response.json(null, { status: 401, headers });
    return Response.json(await staffCatalogue(supabase, isAdminRole(admin.role)), { headers });
  } catch {
    return Response.json(null, { status: 503, headers });
  }
};
