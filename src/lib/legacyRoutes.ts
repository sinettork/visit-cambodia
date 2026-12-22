import { publicSections } from "./site.ts";

const legacyRoutes = new Set<string>(publicSections);

// A single segment such as /plan also matches the request-rendered /[lang] homepage.
export function legacyTarget(url: URL) {
  const path = url.pathname.replace(/^\/+|\/+$/g, "");
  if (!legacyRoutes.has(path) && !/^(destinations|regions|laws)\//.test(path)) return null;

  const query = new URLSearchParams(url.searchParams);
  const lang = query.get("lang") === "en" ? "en" : "km";
  query.delete("lang");
  return "/" + lang + "/" + path + (query.size ? "?" + query : "");
}
