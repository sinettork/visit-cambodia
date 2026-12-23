import { choiceKey, europeanDefaults, googleDefaults, permittedTags, readChoices, shouldExpire, type Choices } from "./consent";

const notice = document.querySelector<HTMLElement>("#cookie-notice")!;
const dialog = document.querySelector<HTMLDialogElement>("#cookie-dialog")!;
const settings = document.querySelector<HTMLButtonElement>("#cookie-settings")!;
const analytics = dialog.querySelector<HTMLInputElement>('[name="analytics"]')!;
const ads = dialog.querySelector<HTMLInputElement>('[name="ads"]')!;
const page = { analytics: notice.dataset.analytics === "yes", ads: notice.dataset.ads === "yes" };
const reject = { analytics: false, ads: false };
let current: Choices | null = null;
let started = false;
let temporary = false;

function storedChoice() {
  try { return readChoices(localStorage.getItem(choiceKey)); }
  catch { return null; }
}

function removeCookies(choice: Choices) {
  try {
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0].trim();
      if (!shouldExpire(name, choice)) continue;
      const expiry = name + "=; Max-Age=0; Path=/; SameSite=Lax";
      document.cookie = expiry;
      document.cookie = expiry + "; Domain=" + location.hostname;
      if (location.hostname === "www.camboquest.site") document.cookie = expiry + "; Domain=camboquest.site";
    }
  } catch { /* Blocked cookie access must not enable a tag. */ }
}

function addScript(src: string, anonymous = false) {
  const script = document.createElement("script");
  script.async = true;
  if (anonymous) script.crossOrigin = "anonymous";
  script.src = src;
  document.head.append(script);
}

function startTags(choice: Choices) {
  const allowed = permittedTags(page, choice);
  if (started || (!allowed.analytics && !allowed.ads)) return;
  started = true;
  const google = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  const dataLayer = google.dataLayer ??= [];
  // Use the native gtag arguments queue. The regional CMP retains the final say.
  function gtag(..._args: unknown[]) { dataLayer.push(arguments); }
  google.gtag = gtag;
  gtag("consent", "default", europeanDefaults);
  gtag("consent", "default", googleDefaults(allowed));
  if (allowed.analytics) {
    gtag("js", new Date());
    addScript("https://www.googletagmanager.com/gtm.js?id=GTM-PBCTDLCW");
  }
  const publisher = document.querySelector<HTMLMetaElement>('meta[name="google-adsense-account"]')?.content;
  if (allowed.ads && publisher) {
    addScript("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + publisher, true);
  }
}

function apply(next: Choices | null) {
  const changed = current?.ads !== next?.ads || current?.analytics !== next?.analytics;
  if (next) removeCookies(next);
  if (started && changed) {
    // Remove running scripts and third-party frames, including on withdrawal in another tab.
    location.reload();
    return;
  }
  current = next;
  notice.hidden = next !== null;
  if (next) startTags(next);
}

function save(next: Choices) {
  if (dialog.open) dialog.close();
  try {
    localStorage.setItem(choiceKey, JSON.stringify({ ...next, savedAt: Date.now() }));
    temporary = false;
  } catch {
    temporary = true;
    try { localStorage.removeItem(choiceKey); } catch { /* This page only. */ }
  }
  apply(next);
}

function manage() {
  analytics.checked = current?.analytics ?? false;
  ads.checked = current?.ads ?? false;
  dialog.showModal();
}

settings.hidden = false;
settings.addEventListener("click", manage);
document.getElementById("cookie-manage")!.addEventListener("click", manage);
document.getElementById("cookie-close")!.addEventListener("click", () => dialog.close());
document.getElementById("cookie-accept")!.addEventListener("click", () => save({ analytics: true, ads: true }));
for (const id of ["cookie-reject", "cookie-none"]) {
  document.getElementById(id)!.addEventListener("click", () => save(reject));
}
dialog.querySelector("form")!.addEventListener("submit", event => {
  event.preventDefault();
  save({ analytics: analytics.checked, ads: ads.checked });
});
window.addEventListener("storage", event => {
  if (event.key === choiceKey || event.key === null) {
    temporary = false;
    if (dialog.open) dialog.close();
    apply(storedChoice());
  }
});
window.addEventListener("pageshow", event => {
  if (event.persisted && !temporary) apply(storedChoice());
});
// Keep footer and keyboard targets reachable behind the non-modal banner.
if ("ResizeObserver" in window) new ResizeObserver(() => {
  const space = notice.hidden ? "" : notice.offsetHeight + 28 + "px";
  document.body.style.paddingBottom = space;
  document.documentElement.style.scrollPaddingBottom = space;
}).observe(notice);
apply(storedChoice());
