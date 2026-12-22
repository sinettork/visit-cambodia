import type { SupabaseClient } from "@supabase/supabase-js";

export type AdminMediaOption = { url: string; title: string };

const staticMedia: AdminMediaOption[] = [
  { url: "/images/angkor-wat-header.jpg", title: "Angkor Wat header" },
  { url: "/images/food/fish-amok.jpg", title: "Fish Amok" },
  { url: "/images/food/kampot-pepper-crab.jpg", title: "Kampot pepper crab" },
  { url: "/images/food/kep-crab-market.jpg", title: "Kep Crab Market" },
];

export async function getAdminMediaOptions(supabase: SupabaseClient): Promise<AdminMediaOption[]> {
  const { data } = await supabase.storage
    .from("admin-media")
    .list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

  const uploadedMedia = (data ?? [])
    .filter((file) => file.name && file.id)
    .map((file) => ({
      url: supabase.storage.from("admin-media").getPublicUrl(file.name).data.publicUrl,
      title: file.name,
    }));

  return [...uploadedMedia, ...staticMedia];
}
