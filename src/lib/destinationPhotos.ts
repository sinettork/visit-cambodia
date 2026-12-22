import type { Place } from "./catalog";
import type { Cover } from "./share-story";
import photos from "../data/destination-photos.json";

type Attribution = (typeof photos)[keyof typeof photos];
const credits: Readonly<Record<string, Attribution>> = photos;

// A saved story travels without the web page's caption. Carry the attribution
// with the export and never substitute an unreviewed CMS upload.
export function destinationCover(photo?: DestinationPhoto | null): Cover {
  const key = photo?.src.match(/^\/images\/travel\/([a-z0-9-]+)\.webp$/)?.[1];
  if (!key) return { photo: "scenery" };
  if (["siem-reap", "phnom-penh", "island", "kampot", "mondulkiri"].includes(key)) return { photo: key };
  const entry = credits[key];
  if (!entry) return { photo: "scenery" };
  if (!entry.license.startsWith("CC BY")) return { photo: key };
  return {
    photo: key,
    credit: [
      entry.title + " · " + entry.author,
      entry.source,
      "Cropped · " + entry.license + " · " + entry.licenseUrl,
    ],
  };
}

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
