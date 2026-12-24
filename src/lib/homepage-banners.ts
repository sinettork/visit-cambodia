import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables, TablesInsert } from "./database.types";
import { sampleEvents } from "../data/events-data.ts";
import { isBannerFile, maxSlides } from "./banner-sizes.ts";

export const bannerStates = { draft: "Draft", published: "Published", paused: "Paused" };
type Banner = Tables<"homepage_banners">;
export type EventSlide = { title: string; href?: string; desktop: string; mobile?: string; seconds: number };

export function cambodiaDay(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Phnom_Penh" }).format(now);
}

export function bannerStage(banner: Pick<Banner, "status" | "starts_on" | "ends_on">, today = cambodiaDay()) {
  if (banner.status !== "published") return banner.status === "paused" ? "Paused" : "Draft";
  if (banner.starts_on > today) return "Scheduled";
  if (banner.ends_on < today) return "Ended";
  return "Live";
}

function validDay(day: string) {
  return /^[1-9]\d{3}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day))
    && new Date(day).toISOString().slice(0, 10) === day;
}

export function bannerFields(form: URLSearchParams) {
  const field = (key: string) => form.get(key)?.trim() ?? "";
  const desktop = form.getAll("desktop");
  const mobile = form.getAll("mobile");
  const values: TablesInsert<"homepage_banners"> = {
    title_en: field("title_en"), title_km: field("title_km"),
    event_slug: field("event_slug") || null, status: field("status"),
    starts_on: field("starts_on"), ends_on: field("ends_on"),
    sort_order: Number(field("sort_order")), slide_seconds: Number(field("slide_seconds")),
    slides: desktop.map((file, i) => ({ desktop: file, mobile: mobile[i] || null })),
  };
  let error = "";
  if (![values.title_en, values.title_km].every(title => title && title.length <= 150)) {
    error = "Enter both event titles, up to 150 characters each.";
  } else if (values.event_slug && !sampleEvents.some(event => event.slug === values.event_slug)) {
    error = "Choose an event from the list.";
  } else if (!Object.hasOwn(bannerStates, values.status)) error = "Choose a valid publishing status.";
  else if (!validDay(values.starts_on) || !validDay(values.ends_on) || values.ends_on < values.starts_on) {
    error = "Enter valid dates. The last day must be on or after the first day.";
  } else if (!/^\d{1,3}$/.test(field("sort_order"))) error = "Enter an order between 0 and 999.";
  else if (!Number.isInteger(values.slide_seconds) || values.slide_seconds < 3 || values.slide_seconds > 30) {
    error = "Choose 3 to 30 seconds per slide.";
  } else if (!desktop.length || desktop.length > maxSlides || desktop.length !== mobile.length
    || values.slides.some(slide => !isBannerFile(slide.desktop, "desktop") || (slide.mobile && !isBannerFile(slide.mobile, "mobile")))) {
    error = "Add a desktop design for every slide. You can use up to " + maxSlides + " slides.";
  }
  return { values, error };
}

export function activeBanners(client: SupabaseClient<Database>) {
  const today = cambodiaDay();
  return client.from("homepage_banners")
    .select("id,title_en,title_km,event_slug,slides,slide_seconds,ends_on")
    .eq("status", "published").lte("starts_on", today).gte("ends_on", today)
    .order("sort_order").order("id").abortSignal(AbortSignal.timeout(2500));
}

export async function homepageSlides(client: SupabaseClient<Database>, lang: "en" | "km"): Promise<EventSlide[]> {
  // Use the anonymous client even when an administrator is viewing the public site.
  const { data, error } = await activeBanners(client);
  if (error) {
    console.warn("Homepage banners unavailable", error.code);
    return [];
  }
  const media = client.storage.from("admin-media");
  return data.flatMap(banner => banner.slides.map(slide => ({
    title: lang === "km" ? banner.title_km : banner.title_en,
    href: banner.event_slug ? "/" + lang + "/events#" + banner.event_slug : undefined,
    seconds: banner.slide_seconds,
    desktop: media.getPublicUrl(slide.desktop).data.publicUrl,
    mobile: slide.mobile ? media.getPublicUrl(slide.mobile).data.publicUrl : undefined,
  })));
}
