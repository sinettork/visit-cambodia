import type { Place } from "./catalog";

// Straight-line distance only. A useful road or ferry route can be much longer.
const nearbyRadiusKm = 50;
const radians = Math.PI / 180;

type Location = Pick<Place, "slug" | "lat" | "lng">;

function distanceKm(from: Location, to: Location) {
  if (from.lat == null || from.lng == null || to.lat == null || to.lng == null) return Infinity;
  const a = Math.sin((to.lat - from.lat) * radians / 2) ** 2 +
    Math.cos(from.lat * radians) * Math.cos(to.lat * radians) *
    Math.sin((to.lng - from.lng) * radians / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function nearbyPlaces<T extends Location>(origin: Location, places: T[]) {
  const ranked = places
    .filter(place => place.slug !== origin.slug)
    .map(place => ({ place, distance: distanceKm(origin, place) }))
    .filter(item => Number.isFinite(item.distance))
    .sort((a, b) => a.distance - b.distance);
  const local = ranked.filter(item => item.distance <= nearbyRadiusKm);
  return {
    furtherAway: !local.length,
    items: local.length ? local.slice(0, 6) : ranked.slice(0, 2),
  };
}
