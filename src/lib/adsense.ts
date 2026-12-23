import type { Lang } from "./i18n";

// Opt in reviewed travel articles. New listings, search results and tools stay ad-free.
// https://support.google.com/adsense/answer/9727
const adPages = new Set([
  "", "/plan", "/itineraries", "/food", "/events",
  "/regions/siem-reap", "/regions/phnom-penh", "/regions/kampot",
  "/destinations/angkor-wat", "/destinations/koh-rong",
]);

export function allowsAdSense(lang: Lang, path: string) {
  return lang === "en" && adPages.has(path);
}
