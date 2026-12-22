import type { Tables } from "./database.types";

export const campaignKinds = { collaboration: "Collaboration", sponsorship: "Sponsorship" };
export const campaignStates = { draft: "Draft", approved: "Approved", paused: "Paused", archived: "Archived" };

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
  };
  let error = "";
  if (!values.name || values.name.length > 120) error = "Enter an organization name up to 120 characters.";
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

export function campaignFields(form: URLSearchParams) {
  const place = field(form, "place_id");
  const values = {
    title: field(form, "title") ?? "",
    kind: field(form, "kind") ?? "",
    status: field(form, "status") ?? "",
    starts_on: field(form, "starts_on"),
    ends_on: field(form, "ends_on"),
    place_id: recordId(place ?? undefined),
    show_credit: form.get("show_credit") === "yes",
    credit_en: field(form, "credit_en"),
    credit_km: field(form, "credit_km"),
  };
  const { title, kind, status, starts_on, ends_on, place_id, show_credit, credit_en, credit_km } = values;
  let error = "";
  if (!title || title.length > 120) error = "Enter a campaign title up to 120 characters.";
  else if (!Object.hasOwn(campaignKinds, kind) || !Object.hasOwn(campaignStates, status)) error = "Choose a valid type and status.";
  else if ((starts_on && !isDate(starts_on)) || (ends_on && !isDate(ends_on))) error = "Enter valid campaign dates.";
  else if ((status === "approved" || show_credit) && (!starts_on || !ends_on)) error = "Set both dates before approval or opting into a public credit.";
  else if (starts_on && ends_on && ends_on < starts_on) error = "The end date must be on or after the start date.";
  else if (place && !place_id) error = "Choose a valid destination.";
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
