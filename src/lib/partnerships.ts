import type { Tables } from "./database.types";

export const campaignKinds = { collaboration: "Collaboration", sponsorship: "Sponsorship", affiliate: "Affiliate link" };
export const campaignStates = { draft: "Draft", approved: "Approved", paused: "Paused", archived: "Archived" };

export const applicationStages = {
  prospect: "Considering", applied: "Applied", approved: "Approved", paused: "Paused", declined: "Declined",
};
export const bookingActions = {
  stay: { en: "Check rates on", km: "ពិនិត្យតម្លៃលើ" },
  tour: { en: "Explore tours on", km: "ស្វែងរកដំណើរកម្សាន្តតាម" },
  ticket: { en: "Find tickets on", km: "រកសំបុត្រចូលទស្សនាតាម" },
  flight: { en: "Find flights on", km: "រកជើងហោះហើរតាម" },
  transfer: { en: "Find transfers on", km: "រកសេវាដឹកជញ្ជូនតាម" },
};
type BookingAction = keyof typeof bookingActions;
export const affiliatePrograms = {
  "booking.com": { name: "Booking.com", actions: ["stay"] },
  "trip.com": { name: "Trip.com", actions: ["stay", "flight", "transfer", "tour", "ticket"] },
  "agoda.com": { name: "Agoda", actions: ["stay"] },
  "klook.com": { name: "Klook", actions: ["tour", "ticket", "transfer"] },
  "viator.com": { name: "Viator", actions: ["tour", "ticket", "transfer"] },
} satisfies Record<string, { name: string; actions: BookingAction[] }>;

export function getProgram(domain: string | null) {
  return domain && Object.hasOwn(affiliatePrograms, domain)
    ? affiliatePrograms[domain as keyof typeof affiliatePrograms] : null;
}

export function partnerLogoUrl(domain: string | null, clientId: string | undefined, variant: "logo" | "icon") {
  const id = clientId?.trim();
  if (!id || !getProgram(domain)) return undefined;
  // Only send the program domain. Booking links can contain tracking IDs and stay details.
  const asset = variant === "logo" ? "w/250/h/68/theme/dark/fallback/404/logo" : "w/44/h/44/fallback/404/icon";
  return `https://cdn.brandfetch.io/domain/${domain}/${asset}.webp?c=${encodeURIComponent(id)}`;
}

export function validAffiliateUrl(domain: string | null, url: string) {
  // Preserve the program's query string exactly. Third-party redirects need separate review.
  return !!getProgram(domain) && url.length <= 2048 && !/[\s\\\p{Cc}]/u.test(url)
    && (url.startsWith("https://" + domain + "/") || url.startsWith("https://www." + domain + "/"))
    && URL.canParse(url);
}

export const commissionNotice = {
  en: "CamboQuest may earn a commission when you book through a link below.",
  km: "CamboQuest អាចទទួលបានកម្រៃជើងសារ ប្រសិនបើអ្នកកក់តាមតំណខាងក្រោម។",
};

export function affiliateOffer(row: Pick<Tables<"partner_campaigns">, "kind" | "affiliate_program" | "affiliate_action" | "affiliate_url">) {
  const { affiliate_program: domain, affiliate_url: url } = row;
  const program = getProgram(domain);
  const action = program?.actions.find(key => key === row.affiliate_action);
  if (row.kind !== "affiliate" || !program || !action || !domain || !url || !validAffiliateUrl(domain, url)) return null;
  return { domain, url, name: program.name, label: bookingActions[action] };
}

export type AffiliateOffer = NonNullable<ReturnType<typeof affiliateOffer>>;

// The public credits query already filters approvals and campaign dates. Multiple
// campaigns from the same site still represent just one booking choice.
export function stayOffers(credits: Parameters<typeof affiliateOffer>[0][]) {
  const offers = new Map<string, AffiliateOffer>();
  for (const credit of credits) {
    if (credit.affiliate_action !== "stay") continue;
    const offer = affiliateOffer(credit);
    if (offer && !offers.has(offer.domain)) offers.set(offer.domain, offer);
  }
  return [...offers.values()];
}

export function creditLabel(lang: "en" | "km", kind: string) {
  const sponsor = kind === "sponsorship";
  return lang === "km"
    ? sponsor ? "ឧបត្ថម្ភដោយ" : "សហការជាមួយ"
    : sponsor ? "Sponsored by" : "In partnership with";
}

export function recordId(raw: string | undefined) {
  return raw && /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
}

const field = (form: URLSearchParams, key: string) => form.get(key)?.trim() || null;

export function partnerFields(form: URLSearchParams) {
  const values = {
    name: field(form, "name") ?? "",
    contact_name: field(form, "contact_name"),
    contact_email: field(form, "contact_email"),
    notes: field(form, "notes"),
    affiliate_program: field(form, "affiliate_program"),
    affiliate_status: field(form, "affiliate_status") ?? "prospect",
  };
  let error = "";
  if (!values.name || values.name.length > 120) error = "Enter an organization name up to 120 characters.";
  else if (values.affiliate_program && !getProgram(values.affiliate_program)) error = "Choose a supported affiliate program.";
  else if (!Object.hasOwn(applicationStages, values.affiliate_status)
    || (!values.affiliate_program && values.affiliate_status !== "prospect")) error = "Choose a program and valid application stage.";
  else if (values.contact_name && values.contact_name.length > 120) error = "Use a shorter contact name.";
  else if (values.contact_email && (values.contact_email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact_email))) {
    error = "Enter a valid contact email address.";
  } else if (values.notes && values.notes.length > 2000) error = "Keep private notes within 2,000 characters.";
  return { values, error };
}

function isDate(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function campaignFields(form: URLSearchParams, partner?: Pick<Tables<"partners">, "affiliate_program" | "affiliate_status">) {
  const place = field(form, "place_id");
  const kind = field(form, "kind") ?? "";
  const affiliate = kind === "affiliate";
  const domain = affiliate ? partner?.affiliate_program ?? null : null;
  const program = getProgram(domain);
  const values = {
    title: field(form, "title") ?? "",
    kind,
    status: field(form, "status") ?? "",
    starts_on: field(form, "starts_on"),
    ends_on: field(form, "ends_on"),
    place_id: recordId(place ?? undefined),
    show_credit: form.get("show_credit") === "yes",
    credit_en: affiliate ? program?.name ?? null : field(form, "credit_en"),
    credit_km: affiliate ? program?.name ?? null : field(form, "credit_km"),
    affiliate_program: domain,
    affiliate_action: affiliate ? field(form, "affiliate_action") : null,
    affiliate_url: affiliate ? field(form, "affiliate_url") : null,
  };
  const { title, status, starts_on, ends_on, place_id, show_credit, credit_en, credit_km, affiliate_url } = values;
  let error = "";
  if (!title || title.length > 120) error = "Enter a campaign title up to 120 characters.";
  else if (!Object.hasOwn(campaignKinds, kind) || !Object.hasOwn(campaignStates, status)) error = "Choose a valid type and status.";
  else if ((starts_on && !isDate(starts_on)) || (ends_on && !isDate(ends_on))) error = "Enter valid campaign dates.";
  else if ((status === "approved" || show_credit) && (!starts_on || !ends_on)) error = "Set both dates before approval or public display.";
  else if (starts_on && ends_on && ends_on < starts_on) error = "The end date must be on or after the start date.";
  else if (place && !place_id) error = "Choose a valid destination.";
  else if (affiliate && !program) error = "Set an affiliate program on the organization first.";
  else if (program && !program.actions.some(action => action === values.affiliate_action)) error = "Choose a booking option for this program.";
  else if (affiliate_url && !validAffiliateUrl(domain, affiliate_url)) error = "Use a direct HTTPS link on " + domain + " or www." + domain + ".";
  else if (affiliate && (status === "approved" || show_credit) && (!place_id || !affiliate_url)) error = "Choose a destination and paste the partner's tracking link.";
  else if (affiliate && status === "approved" && partner?.affiliate_status !== "approved") error = "Save a draft until the organization’s affiliate application is approved.";
  else if (show_credit && (!place_id || !credit_en || !credit_km)) error = "Choose a destination and enter both public names to show a credit.";
  else if ((credit_en?.length ?? 0) > 100 || (credit_km?.length ?? 0) > 100) error = "Keep both public names within 100 characters.";
  return { values, error };
}

// Calendar dates, inclusive in Cambodia, matching the public database function.
export function campaignState(campaign: Pick<Tables<"partner_campaigns">, "status" | "starts_on" | "ends_on">,
  today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Phnom_Penh" }).format()) {
  if (campaign.status !== "approved") return campaignStates[campaign.status as keyof typeof campaignStates];
  if (campaign.starts_on && campaign.starts_on > today) return "Scheduled";
  if (campaign.ends_on && campaign.ends_on < today) return "Ended";
  return "Active";
}

export function campaignStage(campaign: Pick<Tables<"partner_campaigns">, "kind" | "status" | "starts_on" | "ends_on">,
  programStatus: string | undefined) {
  const state = campaignState(campaign);
  if (campaign.kind === "affiliate" && campaign.status === "approved" && state !== "Ended" && programStatus !== "approved") {
    return "Program on hold";
  }
  return state;
}
