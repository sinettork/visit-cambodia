import { isAdminForm } from "../../../../lib/admin-request";
import type { APIRoute } from "astro";
import { getAdminContext, isAdminRole } from "../../../../lib/admin";
import { missingProvincePublishFields } from "../../../../lib/admin-publishing";

const textField = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:")
      && !url.username && !url.password;
  } catch {
    return false;
  }
};
const isSafeImageUrl = (value: string) =>
  (value.startsWith("/") && !value.startsWith("//") && !/[\s\u0000-\u001f]/.test(value))
  || isHttpUrl(value);
const urlsFromText = (value: FormDataEntryValue | null) =>
  String(value ?? "").split(/\r?\n/).map((part) => part.trim()).filter(Boolean);

export const POST: APIRoute = async ({ request, cookies, params, redirect }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return redirect("/admin/provinces", 303);

  const { data: current } = await context.supabase.from("provinces").select("publication_status").eq("id", id).maybeSingle();
  if (!current) return redirect("/admin/provinces", 303);

  const form = await request.formData();
  const backWithForm = (url: string) => redirect(url, 307);
  const intent = String(form.get("intent") ?? "save");
  if (intent === "publish" && !isAdminRole(context.admin.role)) return backWithForm("/admin/provinces/" + id + "?error=publish-forbidden");
  if (!["draft", "publish", "save"].includes(intent)) return backWithForm("/admin/provinces/" + id + "?error=save-failed");
  const payload = {
    name_en: textField(form, "name_en"),
    name_km: textField(form, "name_km"),
    banner_image_url: textField(form, "banner_image_url") || null,
    banner_image_alt_en: textField(form, "banner_image_alt_en") || null,
    banner_image_alt_km: textField(form, "banner_image_alt_km") || null,
    banner_image_credit: textField(form, "banner_image_credit") || null,
  };
  if (!payload.name_en || !payload.name_km) return backWithForm("/admin/provinces/" + id + "?error=names-required");

  const sourceUrls = urlsFromText(form.get("source_urls"));
  if (payload.banner_image_url && !isSafeImageUrl(payload.banner_image_url)) return backWithForm("/admin/provinces/" + id + "?error=invalid-image-url");
  if (sourceUrls.some((url) => !isHttpUrl(url))) return backWithForm("/admin/provinces/" + id + "?error=invalid-source-url");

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
    source_urls: sourceUrls,
  };
  if (nextStatus === "published") {
    const missing = missingProvincePublishFields({
      ...payload,
      guide: guidePayload,
      source_urls: guidePayload.source_urls,
    });
    if (missing.length) return backWithForm("/admin/provinces/" + id + "?error=publish-requirements&missing=" + encodeURIComponent(missing.join(",")));
  }

  const { error } = await context.supabase.rpc("admin_save_province", {
    p_id: id,
    p_payload: { ...payload, publication_status: nextStatus },
    p_guide: guidePayload,
  });
  if (error) return backWithForm("/admin/provinces/" + id + "?error=save-failed");
  return redirect("/admin/provinces/" + id + "?saved=" + encodeURIComponent(nextStatus), 303);
};
