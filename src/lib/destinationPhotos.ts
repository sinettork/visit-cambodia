import type { Place } from "./catalog";
import photos from "../data/destination-photos.json";

type Attribution = (typeof photos)[keyof typeof photos];
const credits: Readonly<Record<string, Attribution>> = photos;

export interface DestinationPhoto {
  src: string;
  tile?: string;
  credit: string | null;
  attribution?: Attribution;
}

type PhotoFields = Pick<Place, "slug" | "image_url"> & Partial<Pick<Place, "image_credit">>;

export function destinationPhoto(place: PhotoFields): DestinationPhoto | null {
  const src = "/images/travel/" + place.slug + ".webp";
  // Never attribute a replacement from the CMS to the original photographer.
  if (!Object.hasOwn(credits, place.slug) || (place.image_url && place.image_url !== src)) {
    return place.image_url ? { src: place.image_url, credit: place.image_credit ?? null } : null;
  }

  const attribution = credits[place.slug];
  return {
    src,
    tile: "/images/travel/" + place.slug + "-tile.webp",
    credit: attribution.author,
    attribution,
  };
}
