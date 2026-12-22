export const favoritesKey = "visit-cambodia-favorites";
export const checklistKey = "visit-cambodia-checklist";

export function readTripList(key: string): Set<string> {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(items)) return new Set(items.filter(item => typeof item === "string"));
  } catch {
    // Browsers can block storage or leave an unreadable value across visits.
  }
  return new Set();
}

export function writeTripList(key: string, items: readonly string[]): boolean {
  try {
    if (items.length) localStorage.setItem(key, JSON.stringify(items));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function saveFavorites(favorites: Set<string>) {
  const items = [...favorites];
  if (!writeTripList(favoritesKey, items)) {
    window.dispatchEvent(new Event("cambodia_favorites_error"));
    return;
  }
  window.dispatchEvent(new CustomEvent("cambodia_favorites_updated", { detail: { favorites: items } }));
}
