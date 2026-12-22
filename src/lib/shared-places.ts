import type { Cover, TripStory } from "./share-story";

// The fragment carries only public catalogue slugs. An invalid or empty shared
// list must never be mistaken for a request to show the recipient's own saves.
export function sharedPlaces(hash: string, catalogue: ReadonlySet<string>) {
  if (!hash.startsWith("#places=")) return null;
  const requested = new Set(new URLSearchParams(hash.slice(1)).get("places")?.split(","));
  const places = new Set([...requested].filter(slug => catalogue.has(slug)));
  return { places, incomplete: places.size !== requested.size };
}

export function savedTrip(items: { slug: string; name: string; cover: Cover }[], km: boolean) {
  if (!items.length) return null;
  const count = items.length;
  const names = items.slice(0, count > 3 ? 2 : 3).map(item => item.name);
  if (count > 3) names.push(km ? "និង " + (count - 2) + " កន្លែងទៀត" : "+ " + (count - 2) + " more");
  const story: TripStory = {
    kind: "saved", slug: "saved-places",
    ...(items.find(item => item.cover.photo !== "scenery") ?? items[0]).cover,
    label: km ? "កម្ពុជា" : "Cambodia",
    heading: count === 1 ? items[0].name : count + (km ? " កន្លែង" : " places to explore"),
    message: count === 1 ? (km ? "ចង់ទៅលេងទីនេះជាមួយគ្នាទេ?" : "Want to go together?") : names.join("\n"),
  };
  return { story, hash: "#places=" + items.map(item => item.slug).join(",") };
}
