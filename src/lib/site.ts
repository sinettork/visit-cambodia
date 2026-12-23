export const siteOrigin = "https://www.camboquest.site";
export const nameParts = ["Cambo", "Quest"] as const;
export const siteName = nameParts.join("");

export const publicSections = [
  "about", "contact",
  "explore", "discover", "experiences", "events", "food", "itineraries", "khmer-language-culture",
  "laws", "map", "plan", "privacy", "saved", "tools", "travel-budget",
] as const;
export const travelLawSlugs = ["road-traffic", "tourism-law", "ministry-instruments"] as const;
export const explorePageSize = 12;
export const regionCardLimit = 6;
