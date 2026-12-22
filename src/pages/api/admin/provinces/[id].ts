import type { APIRoute } from "astro";
import { getAdminContext, isAdminRole } from "../../../../lib/admin";
import { missingProvincePublishFields, parseSourceUrls } from "../../../../lib/admin-publishing";

const textField = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export const POST: APIRoute = async ({ request, cookies, params, redirect }) => {
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return redirect("/admin/provinces", 303);

  const { data: current } = await context.supabase.from("provinces").select("publication_status").eq("id", id).maybeSingle();
  if (!current) return redirect("/admin/provinces", 303);

  const form = await request.formData();
  const intent = String(form.get("intent") ?? "save");
  if (intent === "publish" && !isAdminRole(context.admin.role)) return redirect("/admin/provinces/" + id + "?error=publish-forbidden", 303);
  const payload = {
    name_en: textField(form, "name_en"),
    name_km: textField(form, "name_km"),
    banner_image_url: textField(form, "banner_image_url") || null,
    banner_image_alt_en: textField(form, "banner_image_alt_en") || null,
    banner_image_alt_km: textField(form, "banner_image_alt_km") || null,
    banner_image_credit: textField(form, "banner_image_credit") || null,
    updated_at: new Date().toISOString(),
  };
  if (!payload.name_en || !payload.name_km) return redirect("/admin/provinces/" + id + "?error=names-required", 303);

  let nextStatus = current.publication_status;
  if (intent === "draft") nextStatus = "draft";
  if (intent === "publish") nextStatus = "published";
  if (intent === "save" && current.publication_status !== "draft" && context.admin.role === "editor") nextStatus = "draft";

  const guidePayload = {
    province_id: id,
    overview_en: textField(form, "overview_en"),
    overview_km: textField(form, "overview_km"),
    history_en: textField(form, "history_en"),
    history_km: textField(form, "history_km"),
    culture_en: textField(form, "culture_en"),
    culture_km: textField(form, "culture_km"),
    travel_en: textField(form, "travel_en"),
    travel_km: textField(form, "travel_km"),
    attractions_en: textField(form, "attractions_en"),
    attractions_km: textField(form, "attractions_km"),
    stay_guide_en: textField(form, "stay_guide_en"),
    stay_guide_km: textField(form, "stay_guide_km"),
    food_guide_en: textField(form, "food_guide_en"),
    food_guide_km: textField(form, "food_guide_km"),
    source_urls: parseSourceUrls(form.get("source_urls")),
    updated_at: new Date().toISOString(),
  };
  if (nextStatus === "published") {
    const missing = missingProvincePublishFields({
      ...payload,
      guide: guidePayload,
      source_urls: guidePayload.source_urls,
    });
    if (missing.length) return redirect("/admin/provinces/" + id + "?error=publish-requirements&missing=" + encodeURIComponent(missing.join(",")), 303);
  }

  if (nextStatus === "draft") {
    const { error } = await context.supabase.from("provinces").update({ ...payload, publication_status: nextStatus }).eq("id", id);
    if (error) return redirect("/admin/provinces/" + id + "?error=save-failed", 303);
  }
  const { error: guideError } = await context.supabase.from("province_guides").upsert(guidePayload, { onConflict: "province_id" });
  if (guideError) return redirect("/admin/provinces/" + id + "?error=save-failed", 303);
  if (nextStatus !== "draft") {
    const { error } = await context.supabase.from("provinces").update({ ...payload, publication_status: nextStatus }).eq("id", id);
    if (error) return redirect("/admin/provinces/" + id + "?error=save-failed", 303);
  }

  await context.supabase.from("admin_audit_log").insert({
    admin_user_id: context.user.id,
    entity_type: "province",
    entity_id: id,
    action: intent === "publish" ? "publish" : nextStatus === "draft" ? "save_draft" : "update",
    changed_fields: Object.keys(payload).concat(["publication_status", "guide"]),
  });

  return redirect("/admin/provinces/" + id + "?saved=" + encodeURIComponent(nextStatus), 303);
};
