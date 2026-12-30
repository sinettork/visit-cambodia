import type { Lang } from "./i18n";
import type { SearchEntry } from "./search-index";
import { isCatalogueSlug } from "./search.ts";

// Group nearby guides for trip planning. Publication and names come from the live catalogue.
const areas = [
  {
    en: "Siem Reap and the northwest", km: "សៀមរាប និងភាគពាយ័ព្យ",
    slugs: ["siem-reap", "battambang", "banteay-meanchey", "pailin", "oddar-meanchey"],
  },
  {
    en: "Phnom Penh and the southern plains", km: "ភ្នំពេញ និងតំបន់ទំនាបភាគខាងត្បូង",
    slugs: ["phnom-penh", "kandal", "takeo", "prey-veng", "svay-rieng"],
  },
  {
    en: "Coast and islands", km: "តំបន់ឆ្នេរ និងកោះ",
    slugs: ["preah-sihanouk", "kampot", "kep", "koh-kong"],
  },
  {
    en: "Tonlé Sap and inland Cambodia", km: "បឹងទន្លេសាប និងតំបន់ដីគោក",
    slugs: ["kampong-thom", "kampong-chhnang", "pursat", "kampong-speu", "preah-vihear"],
  },
  {
    en: "Mekong and eastern highlands", km: "តាមដងទន្លេមេគង្គ និងតំបន់ខ្ពង់រាបភាគខាងកើត",
    slugs: ["kratie", "mondulkiri", "ratanakiri", "stung-treng", "kampong-cham", "tboung-khmum"],
  },
];

type Link = { name: string; href: string; restricted?: boolean };
type Region = Link & { places: Link[] };

export function guideDirectory(entries: SearchEntry[], lang: Lang) {
  const regions = new Map<string, Region>();
  const label = (entry: SearchEntry) => entry[lang]?.trim() || entry.en.trim();
  for (const entry of entries) {
    if (entry.kind !== "province" || !entry.slug || !isCatalogueSlug(entry.slug)) continue;
    regions.set(entry.slug, { name: label(entry), href: `/${lang}/regions/${entry.slug}`, places: [] });
  }
  for (const entry of entries) {
    if (entry.kind !== "place" || !entry.slug || !entry.province || !isCatalogueSlug(entry.slug)) continue;
    regions.get(entry.province)?.places.push({
      name: label(entry), href: `/${lang}/destinations/${entry.slug}`, restricted: entry.restricted,
    });
  }
  const groups = areas.map(area => {
    const members: Region[] = [];
    for (const slug of area.slugs) {
      const region = regions.get(slug);
      if (!region) continue;
      members.push(region);
      regions.delete(slug);
    }
    return { title: area[lang], members };
  });
  if (regions.size) groups.push({
    title: lang === "km" ? "ខេត្តផ្សេងទៀត" : "More provinces", members: [...regions.values()],
  });
  return groups.filter(group => group.members.length);
}
