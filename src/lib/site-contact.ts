// Limit mailto recipients to a single plain mailbox. No URI escapes or headers.
const mailbox = /^[A-Za-z0-9_+-]+(?:[.][A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:[.][A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function publicAddress(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= 254 && email.indexOf("@") <= 64 && mailbox.test(email) ? email : null;
}

export function correctionLink(email: string, lang: "en" | "km", source: string | null) {
  const path = source && /^\/(en|km)\/(destinations|regions)\/[a-z0-9-]{1,120}$/.test(source) ? source : "";
  const subject = lang === "km" ? "ស្នើកែតម្រូវព័ត៌មាន CamboQuest" : "CamboQuest guide correction";
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject + (path ? " " + path : ""));
}
