import { visitorLinks } from "../src/data/visitor-links.ts";
import { isGovernmentLink } from "../src/lib/content-links.ts";
import { validAffiliateUrl } from "../src/lib/partnerships.ts";
import { siteName, siteOrigin } from "../src/lib/site.ts";
import { rielBanknotes } from "../src/data/riel-banknotes.ts";
import { activities } from "../src/data/experiences.ts";
import { sampleItineraries } from "../src/data/itineraries-data.ts";
import { regionalDishes } from "../src/data/cambodia-guides.ts";
import { sampleEvents } from "../src/data/events-data.ts";
import { phrasebookCategories } from "../src/data/tools-data.ts";

const shareSections = {
  itineraries: sampleItineraries.map(item => item.slug),
  food: ["fish-amok", "kampot-pepper-crab", ...regionalDishes.map(item => item.slug)],
  events: sampleEvents.map(item => item.slug),
  tools: ["currency", "riel-banknotes", "phrasebook", "emergency"],
  "khmer-language-culture": ["phrasebook", "culture"],
};

const base = process.env.BASE_URL || "http://127.0.0.1:4321";
const localDev = ["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname);
const routes = [
  "/",
  "/?lang=km",
  "/?lang=en",
  "/robots.txt",
  "/sitemap.xml",
  ...(localDev ? ["/admin/login"] : ["/admin", "/admin/login", "/admin/2fa", "/api/admin/search-index"]),
  "/en",
  "/km",
  "/en/privacy",
  "/km/privacy",
  "/en/about",
  "/km/about",
  "/en/contact",
  "/km/contact",
  "/en/explore",
  "/km/explore",
  "/en/explore?page=2",
  "/km/explore?page=2",
  "/en/explore?type=accommodation",
  "/km/explore?type=accommodation",
  "/en/destinations/raffles-grand-hotel-angkor",
  "/km/destinations/raffles-grand-hotel-angkor",
  "/en/booking/raffles-grand-hotel-angkor",
  "/km/booking/raffles-grand-hotel-angkor",
  "/en/booking/veranda-natural-resort-kep",
  "/km/booking/veranda-natural-resort-kep",
  "/en/regions/siem-reap",
  "/km/regions/siem-reap",
  "/en/regions/phnom-penh",
  "/km/regions/phnom-penh",
  "/en/destinations/angkor-wat",
  "/km/destinations/angkor-wat",
  "/en/tools",
  "/km/tools",
  "/en/plan",
  "/km/plan",
  ...["experiences", ...activities.map(item => "experiences/" + item.slug)]
    .flatMap(path => ["/en/" + path, "/km/" + path]),
  "/plan?lang=en",
  "/en/destinations/prasat-preah-vihear",
  "/km/regions/oddar-meanchey",
  ...["travel-budget", "itineraries", "khmer-language-culture", "events", "map", "food", "discover", "laws", "laws/road-traffic"]
    .flatMap(path => ["/en/" + path, "/km/" + path]),
  "/en/saved",
  "/km/saved",
  "/explore?lang=en",
  "/destinations/angkor-wat?lang=en"
];

function checkPublicUI(route, html) {
  const problems = [];
  const booking = route.includes("/booking/");
  const home = route.slice(0, 3);
  const homeLabel = home === "/km" ? "ទំព័រដើម" : "Home";
  const firstLink = html.match(/<nav\b[^>]*id="site-navigation"[^>]*>\s*<a\b([^>]*)>([^<]*)<\/a>/);
  if (!firstLink || !firstLink[1].includes(`href="${home}"`) || firstLink[2].trim() !== homeLabel ||
      firstLink[1].includes('aria-current="page"') !== (route === home)) {
    problems.push("expected the localized Home link first in main navigation, marked current only on the homepage");
  }
  const privacyPath = route.slice(0, 3) + "/privacy";
  if (!html.includes('id="cookie-settings"') || !html.includes('id="cookie-notice"') ||
    !html.includes('id="cookie-reject"') || !html.includes('id="cookie-dialog"')) problems.push("missing cookie choices");
  if (/<script[^>]+src="https:\/\/(?:www\.googletagmanager\.com|pagead2\.googlesyndication\.com)/.test(html)) {
    problems.push("optional scripts load before consent");
  }
  if ((booking || /\/(?:contact|saved|privacy)$/.test(route)) && /data-(?:analytics|ads)="yes"/.test(html)) {
    problems.push("optional tracking enabled on a private page");
  }
  // The inline consent module also contains a selector for the publisher meta tag.
  const hasPublisher = /<meta\b[^>]*\bname="google-adsense-account"/i.test(html.split("</head>")[0]);
  if (html.includes('data-ads="yes"') !== hasPublisher) {
    problems.push("ad consent and publisher metadata disagree");
  }
  if (route.endsWith("/map") && !['id="map-nearby"', 'id="nearby-status"', 'id="map-province-filter"'].every(part => html.includes(part))) {
    problems.push("missing nearby control or manual fallback");
  }
  for (const section of ["privacy", "contact", "about"]) {
    if (!html.split("<footer").at(-1).includes('href="' + route.slice(0, 3) + '/' + section + '"')) problems.push("missing localized " + section + " link");
  }
  if (route.endsWith("/contact") && (!html.includes('href="mailto:') || /googletagmanager\.com|adsbygoogle\.js/.test(html.split("</head>")[0]))) problems.push("missing public email or unexpected tags on contact");
  if ((route.startsWith("/km") || /\/(?:privacy|map|saved|tools|explore|booking|experiences)\b/.test(route)) &&
      /adsbygoogle\.js|google-adsense-account/.test(html.split("</head>")[0])) problems.push("unexpected AdSense tag");
  if (route === privacyPath && (!html.includes("Google My Ad Center") || /googletagmanager\.com/.test(html.split("</head>")[0])))
    problems.push("privacy page must provide ad controls without loading tags");
  if (route.endsWith("type=accommodation") && (!html.includes('id="stay-plan"') || html.includes("data-checkin")))
    problems.push("stay search should only ask for location or property");
  if (html.includes("copy-enquiry")) problems.push("retired booking enquiry");
  if (booking && new Set([...html.matchAll(/\sdata-affiliate="([^"]+)"/g)].map(match => match[1])).size < 2)
    problems.push("booking chooser needs at least two providers");
  if (html.includes("data-checkin") && !['data-affiliate="booking.com"', "data-checkout", "data-adults", "data-rooms"].every(value => html.includes(value)))
    problems.push("unexpected or incomplete optional travel dates");
  if (booking && (!html.includes('href="' + route.replace("/booking/", "/destinations/") + '"')
      || /adsbygoogle\.js|googletagmanager\.com/.test(html.split("</head>")[0]))) problems.push("booking navigation or privacy");
  for (const [tag, url] of html.matchAll(/<(?:a|iframe)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/gi)) {
    if (tag.startsWith("<a ") && /\sdata-editorial(?:\s|=)/.test(tag) && Object.values(visitorLinks).includes(url)) continue;
    const program = tag.match(/\sdata-affiliate="([^"]+)"/)?.[1];
    if (program && tag.startsWith("<a ") && /^\/(en|km)\/(destinations|booking)\//.test(route)
      && tag.includes(' rel="sponsored nofollow noopener noreferrer"') && validAffiliateUrl(program, url)) continue;
    if (route === privacyPath && ["https://myadcenter.google.com/", "https://policies.google.com/technologies/partner-sites"].includes(url)) continue;
    if (!/^(?:\/(?![\/\\])|#|mailto:|tel:)/.test(url) && !isGovernmentLink(url)) {
      problems.push("unapproved public link " + url);
    }
  }
  const copy = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  if (/\b(?:example rate|lorem ipsum|demo content|coming soon|localhost|wider trip through|confirm local details before travelling)\b/i.test(copy))
    problems.push("unfinished public copy");
  if (/\/(destinations|regions)\//.test(route)) {
    if (/Confirm with the property|Not yet confirmed|No verified listings are available yet|មិនទាន់បញ្ជាក់|សូមបញ្ជាក់ម៉ោងជាមួយកន្លែងស្នាក់នៅ/.test(copy))
      problems.push("placeholder guide details");
    if (html.includes('id="place-sources"') || /<summary\b[^>]*>\s*<span>\s*(?:Sources|ប្រភពព័ត៌មាន)\s*<\/span>/.test(html))
      problems.push("editorial source list in guide");
  }
  if (route.endsWith("/itineraries")) {
    for (const trip of sampleItineraries) {
      for (const stop of trip.days.flatMap(day => day.highlights)) {
        if (stop.path && !html.includes('href="' + route.slice(0, 3) + stop.path + '"'))
          problems.push("missing itinerary guide link " + stop.path);
      }
    }
  }
  if (route.startsWith("/km/explore") && copy.includes("ស្នាក់នៅនៅ"))
    problems.push("repeated Khmer preposition in stay heading");
  const checkedLinks = route.endsWith("/destinations/koh-rong")
    ? html.replace(`href="${visitorLinks.boat}"`, "") : html;
  if (/href="https:\/\/ctb\.gov\.kh\/travel-tips\/|href="https:\/\/data\.mef\.gov\.kh\/datasets\/pd_68e370856a965e00074a5e7b/.test(checkedLinks))
    problems.push("editorial reference link");
  if (route.endsWith("/travel-budget") && !html.includes('id="budget-results"')) problems.push("missing budget calculator");
  if (route.endsWith("/tools")) {
    if (!html.includes('id="riel-banknotes"') || !html.includes('id="banknote-viewer"')) problems.push("missing banknote viewer");
    const gallery = html.match(/<details[^>]*id="riel-banknotes"[\s\S]*?<\/details>/)?.[0]?.replaceAll("&amp;", "&") ?? "";
    if (/<(?:iframe|a)\b/.test(gallery)) problems.push("banknote gallery should stay on CamboQuest");
    for (const note of rielBanknotes) {
      if (!gallery.includes('src="' + note.front + '"') || !gallery.includes('data-back="' + note.back + '"') || !gallery.includes('datetime="' + note.issued + '"')) {
        problems.push("missing NBC issue " + note.value);
      }
    }
  }
  if (!html.includes('name="robots" content="' + (booking || route.endsWith("/saved") ? "noindex" : "index") + ',follow"')) problems.push("unexpected indexing setting");
  if ((html.match(/<h1\b/g) ?? []).length !== 1) problems.push("expected one page heading");
  const topLinks = html.match(/<a\b[^>]*\shref="#top"[^>]*>/g) ?? [];
  const topLabel = route.startsWith("/km/") || route === "/km" ? "ត្រឡប់ទៅកំពូល" : "Back to top";
  if (topLinks.length !== 1 || !topLinks[0].includes(`aria-label="${topLabel}"`) || !html.includes('id="top"')) {
    problems.push("expected a single localized back-to-top link and its target");
  }
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const wordmark = html.match(/<a\b[^>]*class="wordmark"[^>]*>(.*?)<\/a>/s)?.[1].replace(/<[^>]+>/g, "").trim();
  if (!title?.includes(siteName) || wordmark !== siteName || !html.includes(`property="og:site_name" content="${siteName}"`)) {
    problems.push("site branding missing");
  }
  if (!html.includes(`rel="canonical" href="${siteOrigin}${route}"`)) problems.push("unexpected canonical URL");
  if (!html.includes(`property="og:url" content="${siteOrigin}${route}"`)) problems.push("unexpected social URL");
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  try {
    const graph = JSON.parse(blocks[0]?.[1] ?? "{}")["@graph"] ?? [];
    const page = graph.find(node => node.url === siteOrigin + route);
    if (blocks.length !== 1 || !page?.description || page.inLanguage !== route.slice(1, 3)) {
      problems.push("missing or mismatched localized structured data");
    }
    if (/\/(regions|destinations)\//.test(route) &&
        (!page?.mainEntity?.name || page.breadcrumb?.itemListElement?.at(-1)?.item !== siteOrigin + route)) {
      problems.push("missing guide or breadcrumb markup");
    }
    for (const attraction of page?.mainEntity?.containsPlace ?? []) {
      const { pathname } = new URL(attraction.url);
      if (!pathname.startsWith(route.slice(0, 3) + "/destinations/") || !html.includes('href="' + pathname + '"'))
        problems.push("destination markup does not match a visible local guide link");
    }
  } catch {
    problems.push("invalid JSON-LD");
  }
  for (const lang of ["en", "km"]) {
    const alternate = `${siteOrigin}/${lang}${route.slice(3)}`;
    if (!html.includes(`rel="alternate" hreflang="${lang}" href="${alternate}"`)) {
      problems.push(`unexpected ${lang} alternate URL`);
    }
  }
  if (/^\/(en|km)$/.test(route)) {
    for (const guide of ["regions/siem-reap", "regions/mondulkiri", "destinations/angkor-wat", "destinations/yeak-laom-lake"]) {
      if (!html.includes(`href="${route}/${guide}"`)) problems.push("missing homepage guide link " + guide);
    }
    const head = html.split("</head>")[0];
    if (!/<link rel="icon" type="image\/png" href="\/favicon\.png" sizes="192x192"/.test(head)) {
      problems.push("missing CamboQuest search icon");
    }
    const heading = html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]+>/g, "").trim();
    if (heading !== siteName) problems.push("unexpected homepage name");
  }
  const fields = html.match(/<input\b[^>]*type="search"[^>]*>/g) ?? [];
  const expected = /\/(explore|tools|khmer-language-culture)$/.test(route.split("?")[0]) ? 3 : 2;
  if (fields.length !== expected || fields.some(tag => !/aria-label="[^"]+"/.test(tag))) {
    problems.push("missing search field or accessible name");
  }
  const cards = html.match(/<a\b[^>]*class="destination-tile"[^>]*>[\s\S]*?<\/a>/g) ?? [];
  const saves = html.match(/<button\b[^>]*data-favorite="[^"]+"[^>]*>/g) ?? [];
  const detail = route.includes("/destinations/");
  const page = route.slice(4);
  if (Object.hasOwn(shareSections, page) || /^(explore(?:\?|$)|regions\/|destinations\/|experiences\/|saved$)/.test(page)) {
    const share = html.match(/<button\b[^>]*\bdata-share-story="[^"]+"[^>]*>/g) ?? [];
    const dialogs = html.match(/<dialog\b[^>]*\bid="share-story"/g) ?? [];
    const actions = html.match(/<button\b[^>]*\bdata-(?:send-link|send|save|link)(?=[=\s>])[^>]*>[\s\S]*?<\/button>/g) ?? [];
    if (actions.length < 3 || actions.some(action => !/<svg\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<path\b/.test(action))) {
      problems.push("missing inline share action icon");
    }
    const entries = shareSections[page] ?? [];
    const pageActions = page === "itineraries" ? 0 : 1;
    const phrasebook = entries.includes("phrasebook");
    const label = route.startsWith("/km/") ? "ចែករំលែក" : "Share";
    if (share.length !== entries.length + pageActions + Number(phrasebook) || dialogs.length !== 1 ||
        (phrasebook && !share.some(button => button.includes('data-share-story="phrase"'))) ||
        (entries.length && pageActions && !share.some(button => button.includes('data-share-story="guide"'))) ||
        share.some(button => !button.includes('aria-haspopup="dialog"') || !button.includes('aria-label="' + label)) ||
        entries.some(slug => !html.includes('id="' + slug + '"') ||
          !share.some(button => button.includes('data-share-url="' + siteOrigin + route + '#' + slug + '"')))) {
      problems.push("missing localized share action, route link or shared preview dialog");
    }
  }
  const tripSuggestions = /\/experiences\/(travel-style|today|surprise)$/.test(route)
    ? [...html.matchAll(/<a\b[^>]*href="\/(?:en|km)\/destinations\/([^"]+)"/g)].map(match => match[1]) : [];
  for (const slug of tripSuggestions) {
    if (!saves.some(save => save.includes(`data-favorite="${slug}"`))) problems.push("missing save control for " + slug);
  }
  // Each link takes its accessible name directly from the visible place title and metadata.
  if (cards.some(card => !/<h3\b[^>]*>\s*[^\s<]/.test(card) || !card.includes('href="' + route.slice(0, 3) + "/destinations/")) ||
      saves.length !== cards.length + Number(detail) + tripSuggestions.length) {
    problems.push("place link or save control missing");
  }
  const languagePath = route.slice(0, 3) + "/khmer-language-culture";
  if (!html.match(/<header\b[\s\S]*?<\/header>/)?.[0].includes('href="' + languagePath + '"')) {
    problems.push("missing language and culture navigation");
  }
  if (route === languagePath && !html.includes('id="culture"')) problems.push("missing culture section");
  if (/\/(tools|khmer-language-culture)$/.test(route)) {
    const targets = phrasebookCategories.flatMap(group => group.phrases.map(phrase => "phrase-" + phrase.audio));
    if (new Set(targets).size !== targets.length || targets.some(id => !html.includes('id="' + id + '"'))) {
      problems.push("missing or duplicate phrase link targets");
    }
    const phrasebook = ['id="phrasebook"', 'id="phrase-search"', 'id="phrase-display"',
      'data-audio="/audio/khmer/thank-you.mp3"', 'listen-button', "អរគុណ",
      'id="practice"', 'data-step="-1"', 'data-step="1"'];
    if (!phrasebook.every(value => html.includes(value))) problems.push("missing Khmer phrasebook controls or content");
    for (const location of ["list", "dialog"]) {
      const controls = html.match(new RegExp(`<input[^>]+name="phrase-speed-${location}"[^>]*>`, "g")) ?? [];
      if (!["1", "0.75"].every(rate => controls.some(control => control.includes(`value="${rate}"`)))) {
        problems.push("missing playback speed in phrase " + location);
      }
    }
  }
  if (problems.length) console.error(route, problems);
  return !problems.length;
}

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.status < 500) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Server did not become ready at ${base}`);
}

await waitForServer();

let failed = false;
for (const route of routes) {
  const response = await fetch(new URL(route, base), { redirect: "manual" });
  const location = response.headers.get("location") ?? "";
  let ok = response.status >= 200 && response.status < 400;
  if (route === "/robots.txt") {
    const rules = (await response.text()).split(/\r?\n/);
    ok = response.status === 200 && rules.includes("Disallow: /api/") &&
      rules.includes("Allow: /") && rules.includes("Sitemap: " + siteOrigin + "/sitemap.xml") &&
      !rules.some(rule => /^Disallow: \/(?:admin|$)/.test(rule));
  }
  if (route === "/sitemap.xml") {
    const xml = await response.text();
    const dates = Array.from(xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g), match => Date.parse(match[1]));
    ok = response.status === 200 && dates.length > 0 && dates.every(time => time <= Date.now()) &&
      !/<loc>[^<]*\/(?:admin|api)\b/.test(xml);
  }
  if (/^\/(?:api\/)?admin(?:\/|$)/.test(route)) {
    ok = localDev
      ? response.status === 200 && (await response.text()).includes('name="robots" content="noindex"')
      : response.status === 404 && !location && !/admin\.camboquest\.site|\/api\/admin\/signin/.test(await response.text());
  }
  if (route === "/" || route.startsWith("/?lang=")) {
    const expected = route === "/?lang=km" ? "/km" : "/en";
    ok = response.status === 301 && new URL(location, base).pathname === expected;
  } else if (route.endsWith("?lang=en")) {
    ok = response.status === 301 && new URL(location, base).pathname === "/en" + route.split("?")[0];
  }
  const localized = /^\/(en|km)(?:\/|$)/.test(route);
  const html = localized ? await response.text() : "";
  if (localized && route.includes("/booking/") && response.status === 302) {
    ok = new URL(location, base).href === new URL(route.replace("/booking/", "/destinations/"), base).href;
  } else if (localized) ok = response.status === 200 && checkPublicUI(route, html);
  if (/^\/(en|km)\/(plan|tools)$/.test(route)) {
    const required = ['lang="' + route.slice(1, 3) + '"', 'id="emergency"', 'tel:117"', 'tel:118"', 'tel:119"'];
    if (route.endsWith("/plan")) {
      required.push('id="checklist"', 'id="print-trip"', 'href="https://arrival.gov.kh/', 'href="https://www.evisa.gov.kh/');
    } else {
      required.push('id="bank-rate"', 'id="rate-status"', 'id="custom-rate"', 'id="reset-rate"', 'href="https://data.mef.gov.kh/datasets/');
    }
    const missing = required.filter(fragment => !html.includes(fragment));
    if (missing.length) console.error(route, "missing visitor information", missing);
    ok = ok && missing.length === 0;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${response.status} ${route}${location ? ` → ${location}` : ""}`);
  if (!ok) failed = true;
}

const searches = [["en", "Angkor Wat"], ["km", "កោះរ៉ុង"]];
for (const [lang, term] of searches) {
  const route = `/${lang}/explore`;
  const response = await fetch(base + route + "?q=" + encodeURIComponent(term), { redirect: "manual" });
  const head = (await response.text()).split("</head>")[0];
  const ok = response.status === 200 &&
    response.headers.get("x-robots-tag")?.includes("noindex") &&
    response.headers.get("cache-control")?.includes("no-store") &&
    head.includes('name="robots" content="noindex,follow"') &&
    head.includes(`rel="canonical" href="${siteOrigin}${route}"`) &&
    !/adsbygoogle\.js|googletagmanager\.com|\?q=/.test(head);
  console.log(`${ok ? "PASS" : "FAIL"} ${response.status} ${route} search privacy`);
  if (!ok) failed = true;
}

if (failed) process.exit(1);
console.log(`Verified ${routes.length} Astro routes and ${searches.length} free-text searches`);
