import type { Place } from "./catalog";

// Straight-line distance only. A useful road or ferry route can be much longer.
const nearbyRadiusKm = 50;
const radians = Math.PI / 180;

type Location = Pick<Place, "slug" | "lat" | "lng">;

type Point = Pick<Location, "lat" | "lng">;
function distanceKm(from: Point, to: Point) {
  if (from.lat == null || from.lng == null || to.lat == null || to.lng == null) return Infinity;
  const a = Math.sin((to.lat - from.lat) * radians / 2) ** 2 +
    Math.cos(from.lat * radians) * Math.cos(to.lat * radians) *
    Math.sin((to.lng - from.lng) * radians / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}

// This list has no distant fallback. Keep the visitor's position out of the result.
export function withinReach<T extends Point>(origin: Point, places: T[]) {
  return places.map(place => ({ place, distance: distanceKm(origin, place) }))
    .filter(item => item.distance <= nearbyRadiusKm)
    .sort((a, b) => a.distance - b.distance);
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
