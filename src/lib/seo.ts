import { sectionMetadata } from "../data/search-metadata.ts";
import { provinceSummaries } from "../data/province-summaries.ts";
import type { Lang } from "./i18n";
import { siteName, siteOrigin } from "./site.ts";

interface Crumb { label: string; href: string }

export interface Guide {
  kind: "region" | "place";
  listingType?: string;
  name: string;
  alternateName?: string;
  attractions?: { slug: string; name: string }[];
  introduction: string;
  restricted?: boolean;
  links: Crumb[];
  image?: string;
  province?: string;
  provinceSlug?: string;
  lat?: number | null;
  lng?: number | null;
}

export interface Page {
  lang: Lang;
  path: string;
  canonical: string;
  guide?: Guide;
  booking?: { title: string; description: string };
  directory?: { page: number; filter?: string; examples: string[] };
  image?: string;
}

// Keep complete sentences in both scripts. Never split a Khmer syllable to meet a character target.
function excerpt(text: string, lang: Lang, region: boolean) {
  const clean = text.replace(/\s+/g, " ").trim();
  const [first] = clean.split(/(?<=។)|(?<=[.!?])\s+/u);
  const target = lang === "km" ? 180 : 160;
  return region && clean.length <= target ? clean : first;
}

function guideMetadata(guide: Guide, lang: Lang, path: string) {
  const { name, province, kind, introduction } = guide;
  const km = lang === "km";
  const region = kind === "region";
  const location = province && !name.toLowerCase().includes(province.toLowerCase()) ? province : "";
  const title = region
    ? (km ? "មគ្គុទ្ទេសក៍ទេសចរណ៍" + name : name + ", Cambodia – Travel Guide")
    : [name, location].filter(Boolean).join(km ? " នៅ" : ", ");
  if (guide.restricted) {
    return {
      title: name + (km ? " និងការរឹតត្បិតការចូលទស្សនា" : " – Access Restrictions"),
      description: km
        ? `សូមអានព័ត៌មានអំពីការរឹតត្បិតការចូលទស្សនា${name} និងពិនិត្យសេចក្តីណែនាំថ្មីៗមុនរៀបចំដំណើរ។`
        : `Check access restrictions and the dated travel advisory for ${name}. Find the temple on the map and confirm access with the tourist police.`,
    };
  }
  if (path === "/regions/siem-reap") {
    return {
      title: km ? "កន្លែងដើរលេងនៅសៀមរាប និងគម្រោងដំណើរ ៣ ថ្ងៃ" : "Siem Reap, Cambodia – Things to Do & 3-Day Itinerary",
      description: km
        ? "រៀបចំដំណើរទៅអង្គរវត្ត ប្រាសាទបាយ័ន និងតាព្រហ្ម។ បន្តទៅផ្សារចាស់ ឬកំពង់ភ្លុក ហើយរកកន្លែងស្នាក់នៅ និងកន្លែងញ៉ាំអាហារនៅសៀមរាប។"
        : "Build a 3-day Siem Reap itinerary around Angkor Wat, Bayon and Ta Prohm. Visit the Old Market or Kampong Phluk on Tonlé Sap and find places to stay.",
    };
  }
  if (path === "/regions/phnom-penh") {
    return {
      title: km ? "កន្លែងដើរលេងនៅភ្នំពេញក្នុងមួយថ្ងៃ" : "Things to Do in Phnom Penh – A One-Day Itinerary",
      description: km
        ? "រៀបចំដំណើរមួយថ្ងៃនៅភ្នំពេញ ពីព្រះបរមរាជវាំង និងវត្តព្រះកែវមរកត ទៅសារមន្ទីរជាតិ រួចដើរលេងមាត់ទន្លេពេលល្ងាច។"
        : "Spend a day in Cambodia’s capital. Walk from the Royal Palace and Silver Pagoda to the National Museum, then follow the Phnom Penh riverside at dusk.",
    };
  }
  if (path === "/regions/battambang") {
    return {
      title: km ? "កន្លែងដើរលេងនៅបាត់ដំបង ភ្នំសំពៅ និងណូរី" : "Battambang, Cambodia – Bamboo Train & Bat Caves",
      description: km
        ? "រៀបចំដំណើរលេងក្រុងបាត់ដំបង ជិះណូរី និងទៅមើលសត្វប្រចៀវនៅភ្នំសំពៅពេលល្ងាច។ រកមើលទីតាំងទាំងនេះលើផែនទី។"
        : "Pair a walk through Battambang’s riverside old town with a bamboo train ride. Find Phnom Sampeau on the map and plan when to reach the bat caves.",
    };
  }
  if (path === "/regions/kep") {
    return {
      title: km ? "កន្លែងដើរលេងនៅកែប ផ្សារក្ដាម និងឧទ្យានជាតិកែប" : "Kep, Cambodia – Crab Market, Beach & National Park",
      description: km
        ? "ទៅលេងឆ្នេរកែប ញ៉ាំគ្រឿងសមុទ្រនៅផ្សារក្ដាម និងដើរលេងក្នុងឧទ្យានជាតិកែប។ មើលរបៀបបញ្ចូលកំពតក្នុងដំណើររបស់អ្នក។"
        : "Plan a trip to Kep Beach, the waterfront Crab Market and Kep National Park. Decide how long to stay and how to combine Kep with Kampot.",
    };
  }
  if (path === "/regions/preah-sihanouk") {
    return {
      title: km ? "ឆ្នេរសមុទ្រ និងកោះនៅខេត្តព្រះសីហនុ" : "Sihanoukville Beaches, Koh Rong & Koh Rong Sanloem",
      description: km
        ? "ស្វែងរកឆ្នេរនៅក្រុងព្រះសីហនុ និងរៀបចំដំណើរតាមទូកទៅកោះរ៉ុង ឬឆកសារ៉ាសិនលើកោះរ៉ុងសន្លឹម។"
        : "Explore beaches in Sihanoukville and plan a ferry trip to Koh Rong or Saracen Bay on Koh Rong Sanloem. Find the island guides and map.",
    };
  }
  if (path === "/regions/kampot") {
    return {
      title: km ? "ដំណើរ ២ ថ្ងៃនៅកំពត មាត់ព្រែក និងចម្ការម្រេច" : "Kampot, Cambodia – A 2-Day Riverside Itinerary",
      description: km
        ? "ដើរលេងមាត់ព្រែកកំពត ភ្លក្សនំបញ្ចុកទឹកម្ហិច និងជ្រើសទៅចម្ការម្រេច ឬព្រៃកោងកាងត្រពាំងសង្កែ។ ស្វែងរកកន្លែងស្នាក់នៅ និងម្ហូបក្នុងតំបន់។"
        : "Spend two days in Kampot exploring the riverside and a pepper farm or Trapeang Sangke mangroves. See when to add Kep or Bokor Mountain.",
    };
  }
  if (path === "/destinations/angkor-wat") {
    return {
      title: name + (km ? " ម៉ោងបើក និងសំបុត្រចូលទស្សនា" : " Sunrise, Opening Hours & Pass Prices"),
      description: km
        ? "ពិនិត្យម៉ោងបើក និងតម្លៃសំបុត្រចូលទស្សនាប្រាសាទអង្គរវត្ត។ រៀបចំដំណើរទៅអង្គរធំ និងប្រាសាទនៅក្បែរគ្នាក្នុងខេត្តសៀមរាប។"
        : "Plan a sunrise visit to Angkor Wat in Siem Reap, Cambodia. Compare Angkor pass prices and check opening hours for the temple and the Bakan sanctuary.",
    };
  }
  if (path === "/destinations/bayon-temple") {
    return {
      title: km ? "ប្រាសាទបាយ័ននៅអង្គរធំ ម៉ោងបើក និងសំបុត្រ" : "Bayon Temple, Angkor Thom – Hours & Admission",
      description: km
        ? "មើលទីតាំងប្រាសាទបាយ័នក្នុងក្រុងអង្គរធំ ម៉ោងចូលទស្សនា និងតម្លៃសំបុត្រ។ រៀបចំដំណើរបន្តទៅអង្គរវត្ត និងប្រាសាទតាព្រហ្ម។"
        : "Find Bayon Temple in Angkor Thom near Siem Reap. Check visiting hours and admission, then plan a Small Circuit route with Angkor Wat and Ta Prohm.",
    };
  }
  if (path === "/destinations/ta-prohm") {
    return {
      title: km ? "ប្រាសាទតាព្រហ្មនៅសៀមរាប ម៉ោងបើក និងផែនទី" : "Ta Prohm Temple, Siem Reap – Opening Hours & Map",
      description: km
        ? "រកទីតាំងប្រាសាទតាព្រហ្មនៅលើផ្លូវវង់តូចក្នុងតំបន់អង្គរ។ ពិនិត្យម៉ោងបើក និងតម្លៃសំបុត្រមុនចេញដំណើរពីក្រុងសៀមរាប។"
        : "Locate Ta Prohm on the Angkor Small Circuit in Siem Reap, check admission and opening hours, and find nearby Bayon Temple and Angkor Wat.",
    };
  }
  if (path === "/destinations/koh-rong") {
    return {
      title: name + (km ? " ឆ្នេរ និងការធ្វើដំណើរតាមទូក" : " Beaches & Ferry Guide"),
      description: km
        ? "ជ្រើសរើសឆ្នេរ និងតំបន់ស្នាក់នៅលើកោះរ៉ុង។ ពិនិត្យទីតាំងផែ កាលវិភាគទូក និងម៉ោងត្រឡប់មកវិញមុនចេញដំណើរ។"
        : "Compare Koh Touch and Sok San on Koh Rong, check your ferry pier in Sihanoukville and estimate the cost of a return speedboat ticket.",
    };
  }
  const summary = (region && provinceSummaries[path]?.[lang]) || excerpt(introduction, lang, region);
  if (summary && (!km || /[\u1780-\u17ff]/.test(summary))) {
    return { title, description: summary };
  }
  return {
    title,
    description: km
      ? "ស្វែងយល់ពី" + name + " និងព័ត៌មានសម្រាប់រៀបចំដំណើរកម្សាន្តរបស់អ្នកនៅកម្ពុជា។"
      : "Explore " + name + " and find practical information for your trip to Cambodia.",
  };
}

function pageCopy({ lang, path, guide, directory, booking }: Page) {
  if (booking) return booking;
  if (guide) return guideMetadata(guide, lang, path);
  const section = sectionMetadata(path, lang);
  if (!section) throw new Error("Missing search metadata for " + path);
  if (!directory || (directory.page === 1 && !directory.filter)) return section;

  const { page, filter, examples } = directory;
  const km = lang === "km";
  const pageLabel = km ? "ទំព័រ " + page.toLocaleString("km-KH-u-nu-khmr") : "Page " + page;
  const label = filter || section.title;
  const title = page > 1 ? label + " – " + pageLabel : label;
  const names = examples.join(km ? " និង" : " and ");
  const description = names
    ? (km ? "រកមើលកន្លែងដូចជា" + names + "។" : "Find places including " + names + ".")
    : (km ? "សាកល្បងប្តូរពាក្យស្វែងរក ឬតម្រង។" : "Try another search or change your filters.");
  return { title, description: title + (km ? "។ " : ". ") + description };
}

function entityType(guide: Guide) {
  if (guide.kind === "region") return "TouristDestination";
  switch (guide.listingType) {
    case "attraction": return "TouristAttraction";
    case "accommodation": return "LodgingBusiness";
    case "restaurant": return "Restaurant";
    default: return "Place";
  }
}

function absoluteImage(src?: string) {
  if (!src || !URL.canParse(src, siteOrigin)) return;
  const url = new URL(src, siteOrigin);
  if (url.protocol === "https:") return url.href;
}

function guideEntity(guide: Guide, url: string, lang: Lang, description: string, image?: string) {
  const { name, province, lat, lng } = guide;
  const country = { "@type": "Country", name: lang === "km" ? "កម្ពុជា" : "Cambodia" };
  const regionUrl = province && guide.provinceSlug
    ? siteOrigin + "/" + lang + "/regions/" + encodeURIComponent(guide.provinceSlug)
    : undefined;
  const geo = typeof lat === "number" && Math.abs(lat) <= 90 && typeof lng === "number" && Math.abs(lng) <= 180
    ? { "@type": "GeoCoordinates", latitude: lat, longitude: lng }
    : undefined;
  const attractions = guide.kind === "region" && guide.attractions?.length
    ? guide.attractions.map(place => {
        const href = siteOrigin + "/" + lang + "/destinations/" + encodeURIComponent(place.slug);
        return { "@type": "TouristAttraction", "@id": href + "#place", name: place.name, url: href };
      })
    : undefined;
  return {
    "@type": entityType(guide), "@id": url + "#place", name, url, description, image, geo,
    alternateName: guide.alternateName && guide.alternateName !== name ? guide.alternateName : undefined,
    containsPlace: attractions,
    containedInPlace: guide.kind === "region" ? country : regionUrl ? {
      "@type": "TouristDestination", "@id": regionUrl + "#place",
      name: province, url: regionUrl, containedInPlace: country,
    } : undefined,
    address: province ? { "@type": "PostalAddress", addressRegion: province, addressCountry: "KH" } : undefined,
  };
}

export function searchMetadata(page: Page) {
  const { lang, path, canonical, guide } = page;
  const { title, description } = pageCopy(page);
  const pageTitle = title + " | " + siteName;
  const image = absoluteImage(guide?.image || page.image);
  const publisher = !path ? {
    "@type": "Organization", "@id": siteOrigin + "/#organization",
    name: siteName, url: siteOrigin + "/", logo: siteOrigin + "/camboquest-logo.png",
  } : undefined;
  const site = {
    "@type": "WebSite", "@id": siteOrigin + "/#website", url: siteOrigin + "/",
    name: siteName, inLanguage: ["en", "km"],
    publisher: publisher && { "@id": publisher["@id"] },
  };
  const breadcrumb = guide && {
    "@type": "BreadcrumbList",
    itemListElement: [...guide.links, { label: guide.name, href: canonical }].map(({ label, href }, i) => ({
      "@type": "ListItem", position: i + 1, name: label, item: new URL(href, siteOrigin).href,
    })),
  };
  const collection = ["/explore", "/experiences", "/food", "/events", "/itineraries", "/laws"].includes(path);
  const webPage = {
    "@type": page.directory?.filter ? "SearchResultsPage" : collection ? "CollectionPage" : "WebPage",
    "@id": canonical + "#page", url: canonical, name: pageTitle, description, inLanguage: lang,
    isPartOf: { "@id": site["@id"] }, image, breadcrumb,
    mainEntity: guide && guideEntity(guide, canonical, lang, description, image),
  };
  // Inline JSON-LD includes editor-provided text. A literal </script> must never close the element.
  const graph = publisher ? [site, webPage, publisher] : [site, webPage];
  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replace(/</g, "\\u003c");
  return { pageTitle, pageDescription: description, image, jsonLd };
}
