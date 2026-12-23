export type StayPlan = {
  checkin: string;
  checkout: string;
  adults: number;
  rooms: number;
};

const dayMs = 86_400_000;

export function cambodiaDay(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Phnom_Penh" }).format(now);
}

function dayValue(day: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return NaN;
  const value = Date.parse(day);
  return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === day ? value : NaN;
}

export function nextDay(day: string) {
  const value = dayValue(day);
  return Number.isFinite(value) && day < "9999-12-31"
    ? new Date(value + dayMs).toISOString().slice(0, 10) : "";
}

export function stayNights(plan: StayPlan) {
  return (dayValue(plan.checkout) - dayValue(plan.checkin)) / dayMs;
}

export function validPreferences(plan: unknown, today = cambodiaDay()): plan is StayPlan {
  if (!plan || typeof plan !== "object") return false;
  const p = plan as StayPlan;
  return typeof p.checkin === "string" && typeof p.checkout === "string"
    && ((!p.checkin && !p.checkout) || (p.checkin >= today && stayNights(p) > 0))
    && Number.isInteger(p.adults) && p.adults >= 1 && p.adults <= 16
    && Number.isInteger(p.rooms) && p.rooms >= 1 && p.rooms <= 8 && p.rooms <= p.adults;
}

export function validStay(plan: unknown, today = cambodiaDay()): plan is StayPlan {
  return validPreferences(plan, today) && !!plan.checkin;
}

// Only plain Booking.com property links support this handoff. Never re-encode an
// affiliate's existing tracking parameters or edit signed, redirected or pre-dated URLs.
export function supportsStayDates(original: string) {
  if (!/^https:\/\/(?:www\.)?booking\.com\/hotel\/kh\/[a-z0-9._-]+\.html(?:[?#]|$)/i.test(original)) return false;
  const url = new URL(original);
  return [...url.searchParams.keys()].every(key => ["aid", "label", "lang", "selected_currency", "mcid"].includes(key));
}

export function bookingLink(original: string, plan: StayPlan, today = cambodiaDay()) {
  if (!validStay(plan, today) || !supportsStayDates(original)) return original;
  const [base, ...fragment] = original.split("#");
  const params = new URLSearchParams({
    checkin: plan.checkin, checkout: plan.checkout,
    group_adults: String(plan.adults), no_rooms: String(plan.rooms),
  });
  const suffix = fragment.length ? "#" + fragment.join("#") : "";
  return base + (base.includes("?") ? "&" : "?") + params + suffix;
}
