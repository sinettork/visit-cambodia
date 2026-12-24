import type { APIContext } from "astro";
import { getAdminContext, isAdminRole } from "./admin";
import { isAdminForm } from "./admin-request";
import { readAdminForm } from "./request-guard";

// Admin forms POST back to the current page so validation never puts
// contact details in a redirect, query string or client-side storage.
export async function adminFormContext({ request, cookies, redirect }: Pick<APIContext, "request" | "cookies" | "redirect">) {
  const post = request.method === "POST";
  if (post && !isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  if (!post && !["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405 });
  const { admin, user, supabase } = await getAdminContext(request, cookies);
  if (!admin || !user) return redirect("/admin/login", 303);
  if (!isAdminRole(admin.role)) return new Response("Forbidden", { status: 403 });
  const form = post ? await readAdminForm(request) : null;
  if (form instanceof Response) return form;
  return {
    form, supabase,
    layout: { email: user.email ?? "", displayName: admin.display_name, role: admin.role },
  };
}

export { adminFormContext as businessContext };
export const conflictMessage = "Another administrator changed this record. Reload the page before saving again.";

export function businessError(error: { code: string }) {
  return ["PGRST205", "PGRST204", "PGRST202", "PGRST200", "42P01", "42703"].includes(error.code)
    ? "Business tools are waiting for the partner database migration. Contact the site owner to finish setup."
    : "Unable to load business records. Please try again.";
}

export function activityLink(type: string, id: number | null) {
  if (type === "banner") return "/admin/banners";
  if (type === "partner") return "/admin/partners/" + id;
  if (type === "campaign") return "/admin/campaigns/" + id;
  if (type === "place" || type === "place_guide") return "/admin/places/" + id;
  if (type === "province" || type === "province_guide") return "/admin/provinces/" + id;
  if (type === "media") return "/admin/media";
  return "/admin/activity";
}
