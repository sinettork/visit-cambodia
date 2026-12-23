import type { Place, Province } from "./catalog";
import type { Cover } from "./share-story";
import photos from "../data/destination-photos.json" with { type: "json" };

type Attribution = (typeof photos)[keyof typeof photos];
const credits: Readonly<Record<string, Attribution>> = photos;

// Province scenery is never a substitute for a specific attraction or business.
const banners = {
  "siem-reap": "siem-reap", "phnom-penh": "phnom-penh", "preah-sihanouk": "island",
  kampot: "kampot", mondulkiri: "mondulkiri", "koh-kong": "koh-kong",
} as const;

export function provinceScenery(slug: string) {
  return Object.hasOwn(banners, slug) ? banners[slug as keyof typeof banners] : undefined;
}
const bannerCredits: Readonly<Record<string, Attribution>> = {
  "koh-kong": {
    title: "Wildlife Sanctuary in Koh Kong",
    author: "Un Yarat / U.S. Embassy Phnom Penh",
    source: "https://www.flickr.com/photos/usembassyphnompenh/39524163300/",
    license: "Public Domain Mark 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    alt: {
      en: "Kayaks on a forest-lined river in a Koh Kong wildlife sanctuary",
      km: "ទូកកាយ៉ាក់លើដងស្ទឹងអមដោយព្រៃឈើក្នុងដែនជម្រកសត្វព្រៃនៅខេត្តកោះកុង",
    },
  },
};

// A saved story travels without the web page's caption. Carry the attribution
// with the export and never substitute an unreviewed CMS upload.
export function destinationCover(photo?: DestinationPhoto | null): Cover {
  const key = photo?.src.match(/^\/images\/travel\/([a-z0-9-]+)\.webp$/)?.[1];
  if (!key) return { photo: "scenery" };
  if (Object.values(banners).some(name => name === key)) return { photo: key };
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

export function provinceBanner(province: Pick<Province, "slug" | "banner_image_url" | "banner_image_credit">): DestinationPhoto | null {
  const { slug, banner_image_url: upload, banner_image_credit: credit } = province;
  const key = provinceScenery(slug);
  const src = key && "/images/travel/" + key + ".webp";
  if (upload && upload !== src) return { src: upload, credit };
  if (!src) return null;
  const attribution = bannerCredits[slug];
  return { src, credit: attribution?.author ?? credit, attribution };
}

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
