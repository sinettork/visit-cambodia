import { isAdminForm } from "../../../../lib/admin-request";
import type { APIRoute } from "astro";
import { getAdminContext } from "../../../../lib/admin";
import { readPlaceGuide } from "../../../../lib/place-guide-form";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const form = await request.formData();
  const backWithForm = (error: string) => redirect("/admin/places/new?error=" + encodeURIComponent(error), 307);
  const nameEn = String(form.get("name_en") ?? "").trim();
  const nameKm = String(form.get("name_km") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim();
  const provinceId = Number(form.get("province_id") ?? 0);
  const listingType = String(form.get("listing_type") ?? "attraction");
  const category = String(form.get("category") ?? "history");
  const businessType = String(form.get("business_type") ?? "").trim() || null;
  const imageUrl = String(form.get("image_url") ?? "").trim();

  if (!nameEn || !nameKm || !slug || !Number.isInteger(provinceId) || provinceId <= 0) {
    return backWithForm("Name, slug and province are required.");
  }
  if (!slugPattern.test(slug)) return backWithForm("Slug must use lowercase letters, numbers and hyphens.");
  if (!["attraction", "accommodation", "restaurant"].includes(listingType)) return backWithForm("Invalid listing type.");
  if (!["history", "nature", "beach", "adventure", "culture", "food"].includes(category)) return backWithForm("Invalid category.");
  if (businessType && !["hotel", "guest_house", "restaurant", "cafe", "other"].includes(businessType)) return backWithForm("Invalid business type.");
  if (imageUrl && !isSafeImageUrl(imageUrl)) return backWithForm("Image URL must be a site path or HTTP(S) URL.");

  const sourceUrls = String(form.get("source_urls") ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (sourceUrls.some(url => !isHttpUrl(url))) return backWithForm("Every source URL must be a valid HTTP or HTTPS link.");

  const payload = {
    name_en: nameEn,
    name_km: nameKm,
    slug,
    province_id: provinceId,
    listing_type: listingType,
    category,
    business_type: businessType,
    publication_status: "draft",
    summary_en: String(form.get("summary_en") ?? ""),
    summary_km: String(form.get("summary_km") ?? ""),
    image_url: imageUrl || null,
    image_alt_en: String(form.get("image_alt_en") ?? "").trim() || null,
    image_alt_km: String(form.get("image_alt_km") ?? "").trim() || null,
    image_credit: String(form.get("image_credit") ?? "").trim() || null,
    source_urls: sourceUrls,
  };
  const { data, error } = await context.supabase.from("places").insert(payload).select("id").single();
  if (error || !data) return backWithForm("create-failed");
  const guide = readPlaceGuide(form);
  if (Object.values(guide).some(Boolean)) {
    const { error: guideError } = await context.supabase.from("place_guides").insert({ place_id: data.id, ...guide });
    if (guideError) return redirect("/admin/places/" + data.id + "?error=guide-failed", 307);
  }
  return redirect("/admin/places/" + data.id + "?created=1", 303);
};
