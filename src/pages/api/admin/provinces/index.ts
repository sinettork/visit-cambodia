import { isAdminForm } from "../../../../lib/admin-request";
import type { APIRoute } from "astro";
import { getAdminContext } from "../../../../lib/admin";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const form = await request.formData();
  const backWithForm = (error: string) => redirect("/admin/provinces/new?error=" + error, 307);
  const nameEn = String(form.get("name_en") ?? "").trim();
  const nameKm = String(form.get("name_km") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim();
  const bannerUrl = String(form.get("banner_image_url") ?? "").trim();

  if (!nameEn || !nameKm || !slug || !slugPattern.test(slug)) {
    return backWithForm("create-failed");
  }
  if (bannerUrl) {
    try {
      const parsed = new URL(bannerUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error("Unsupported URL scheme");
    } catch {
      return backWithForm("create-failed");
    }
  }

  const { data: existing } = await context.supabase.from("provinces").select("id").eq("slug", slug).maybeSingle();
  if (existing) return backWithForm("duplicate-slug");

  const { data: province, error } = await context.supabase
    .from("provinces")
    .insert({ name_en: nameEn, name_km: nameKm, slug, banner_image_url: bannerUrl || null, publication_status: "draft" })
    .select("id")
    .single();
  if (error || !province) return backWithForm("create-failed");

  return redirect("/admin/provinces/" + province.id + "?created=1", 303);
};
