export const siteOrigin = "https://camboquest.vercel.app";
export const nameParts = ["Cambo", "Quest"] as const;
export const siteName = nameParts.join("");

export const publicSections = [
  "explore", "discover", "events", "food", "itineraries", "khmer-language-culture",
  "laws", "map", "plan", "saved", "tools",
] as const;
export const travelLawSlugs = ["road-traffic", "tourism-law", "ministry-instruments"] as const;
export const explorePageSize = 12;
export const regionCardLimit = 6;
