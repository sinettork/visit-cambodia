import type { APIRoute } from "astro";
import { getAdminContext } from "../../../../lib/admin";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const form = await request.formData();
  const nameEn = String(form.get("name_en") ?? "").trim();
  const nameKm = String(form.get("name_km") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim();
  const bannerUrl = String(form.get("banner_image_url") ?? "").trim();

  if (!nameEn || !nameKm || !slug || !slugPattern.test(slug)) {
    return redirect("/admin/provinces/new?error=create-failed", 303);
  }
  if (bannerUrl) {
    try {
      const parsed = new URL(bannerUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error("Unsupported URL scheme");
    } catch {
      return redirect("/admin/provinces/new?error=create-failed", 303);
    }
  }

  const { data: existing } = await context.supabase.from("provinces").select("id").eq("slug", slug).maybeSingle();
  if (existing) return redirect("/admin/provinces/new?error=duplicate-slug", 303);

  const { data: province, error } = await context.supabase
    .from("provinces")
    .insert({ name_en: nameEn, name_km: nameKm, slug, banner_image_url: bannerUrl || null, publication_status: "draft" })
    .select("id")
    .single();
  if (error || !province) return redirect("/admin/provinces/new?error=create-failed", 303);

  await context.supabase.from("admin_audit_log").insert({
    admin_user_id: context.user.id,
    entity_type: "province",
    entity_id: province.id,
    action: "create",
    changed_fields: ["name_en", "name_km", "slug", "banner_image_url", "publication_status"],
  });

  return redirect("/admin/provinces/" + province.id + "?created=1", 303);
};
