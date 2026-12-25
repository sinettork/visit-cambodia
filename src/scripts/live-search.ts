import { createSearchIndex, suggestionUrl, type SearchEntry, type SearchFilters } from "../lib/search-index";
import "../styles/live-search.css";

const admin = !!document.querySelector("#admin-finder");
const lang = document.documentElement.lang === "km" ? "km" : "en";
const km = lang === "km";
const messages = km ? {
  label: "លទ្ធផលស្វែងរក", loading: "កំពុងស្វែងរក…", none: "រកមិនឃើញឈ្មោះដែលត្រូវគ្នា",
  unavailable: "សូមចុច Enter ដើម្បីស្វែងរក", all: "ស្វែងរកទាំងអស់", province: "ខេត្ត/ក្រុង",
  attraction: "កន្លែងទស្សនា", accommodation: "កន្លែងស្នាក់នៅ", restaurant: "ភោជនីយដ្ឋាន", stays: "ស្នាក់នៅ",
} : {
  label: "Search suggestions", loading: "Searching…", none: "No matching names",
  unavailable: "Press Enter to search", all: "Search all", province: "Province",
  attraction: "Attraction", accommodation: "Stay", restaurant: "Restaurant", stays: "Stays in",
};
const menu = [...document.querySelectorAll<HTMLAnchorElement>("#adminNavigation nav a")].map(link => ({
  kind: "page" as const, en: link.textContent!.trim(), href: link.href,
}));
const findPages = createSearchIndex(menu);

function prepare(entries: SearchEntry[]) {
  const provinces = new Map(entries.filter(item => item.kind === "province")
    .map(item => [admin ? String(item.id) : item.slug, km ? item.km || item.en : item.en]));
  const find = createSearchIndex(entries);
  return { find, provinces, expires: Date.now() + 30_000 };
}

type Index = ReturnType<typeof prepare>;
let index: Index | undefined;
let loading: Promise<Index> | undefined;
let retryAt = 0;

function loadIndex() {
  if (index && index.expires > Date.now()) return Promise.resolve(index);
  if (Date.now() < retryAt) return Promise.reject(new Error("Search unavailable"));
  // One in-flight request per document, shared by the header, directory and footer.
  if (!loading) {
    loading = fetch(admin ? "/api/admin/search-index" : "/api/search-index", {
      credentials: admin ? "same-origin" : "omit",
      signal: AbortSignal.timeout?.(8000),
    }).then(async response => {
      if (!response.ok) throw new Error("Search unavailable");
      return index = prepare(await response.json());
    }).catch(error => {
      retryAt = Date.now() + 2000;
      throw error;
    }).finally(() => { loading = undefined; });
  }
  return loading;
}

function filtersFor(form: HTMLFormElement, scope: SearchFilters["scope"]): SearchFilters {
  const field = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value;
  const type = field("type");
  return {
    scope: scope === "site" && type === "accommodation" ? "stays" : scope,
    type, province: field("province"), category: field("category"),
    status: field("status"), attention: field("attention"),
  };
}

function describe(item: SearchEntry, filters: SearchFilters, provinces?: Index["provinces"]) {
  if (item.kind === "page") return "Admin page";
  if (item.kind === "partner") return "Organization";
  const region = provinces?.get(item.province);
  const type = item.kind === "province" ? messages.province : item.type === "accommodation"
    ? messages.accommodation : item.type === "restaurant" ? messages.restaurant : messages.attraction;
  if (filters.scope === "stays" && item.type !== "accommodation") {
    return messages.stays + " " + (region ?? (km ? item.km : item.en));
  }
  const state = item.status && item.status.charAt(0).toUpperCase() + item.status.slice(1);
  return [type, region, state].filter(Boolean).join(" · ");
}

function bind(input: HTMLInputElement, number: number) {
  const form = input.form!;
  const wrapper = input.parentElement!;
  const scope = input.dataset.liveSearch as SearchFilters["scope"];
  const results = document.createElement("div");
  results.setAttribute("role", "navigation");
  results.id = "live-results-" + number;
  results.className = "live-results";
  results.hidden = true;
  results.setAttribute("aria-label", messages.label);
  const status = document.createElement("span");
  status.className = "live-search-status";
  status.setAttribute("role", "status");
  wrapper.classList.add("live-search");
  wrapper.append(results, status);
  input.autocomplete = "off";
  input.setAttribute("aria-controls", results.id);
  input.setAttribute("aria-autocomplete", "list");

  let generation = 0;
  function close() {
    generation++;
    results.hidden = true;
    status.textContent = "";
    results.replaceChildren();
  }

  function position() {
    if (results.hidden) return;
    const box = wrapper.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop ?? 0;
    const bottom = top + (viewport?.height ?? innerHeight);
    const width = Math.min(Math.max(box.width, 346), document.documentElement.clientWidth - 24);
    const left = Math.max(12, Math.min(box.left, document.documentElement.clientWidth - width - 12));
    const gap = 6;
    // On a phone the type selector and submit button sit under the site search.
    const typeBottom = form.querySelector('select[name="type"]')?.getBoundingClientRect().bottom ?? 0;
    const offset = form.classList.contains("site-search") ? Math.max(0, typeBottom - box.bottom) : 0;
    results.style.setProperty("--search-offset", offset + "px");
    const below = bottom - box.bottom - offset - gap - 10;
    const above = box.top - top - gap - 10;
    const up = below < 260 && above > below;
    results.style.width = width + "px";
    results.style.left = (left - box.left) + "px";
    results.style.maxHeight = Math.max(110, Math.min(420, up ? above : below)) + "px";
    results.classList.toggle("opens-up", up);
  }

  function show(source?: Index, failed = false) {
    const text = input.value.trim();
    const filters = filtersFor(form, scope);
    const links = source?.find(text, filters) ?? [];
    if (scope === "admin" && (source || failed)) {
      const pages = findPages(text, filters, 2);
      links.splice(Math.min(links.length, 4), 0, ...pages);
    }
    links.splice(6);
    const content = document.createDocumentFragment();
    const announcement = links.length ? messages.label + " · " + links.length
      : failed ? messages.unavailable : source ? messages.none : messages.loading;
    if (!links.length) {
      const line = document.createElement("span");
      line.textContent = announcement;
      content.append(line);
    }
    for (const item of links) {
      const link = document.createElement("a");
      link.href = suggestionUrl(item, filters, lang);
      const name = document.createElement("strong");
      name.textContent = km ? item.km || item.en : item.en;
      const detail = document.createElement("small");
      const secondary = km ? item.en : item.km;
      const alternate = secondary && secondary !== name.textContent ? secondary + " · " : "";
      detail.textContent = alternate + describe(item, filters, source?.provinces);
      link.append(name, detail);
      content.append(link);
    }
    // Don't move a focused link when the first set of suggestions arrives.
    if (source || failed) {
      const more = document.createElement("a");
      more.className = "live-search-all";
      const target = new URL(form.action);
      for (const [key, value] of new FormData(form)) {
        if (typeof value === "string" && value.trim()) target.searchParams.set(key, value.trim());
      }
      more.href = target.href;
      more.textContent = (scope === "admin" ? "Search places" : messages.all) + " “" + text + "”";
      content.append(more);
    }
    results.replaceChildren(content);
    results.hidden = false;
    results.scrollTop = 0;
    status.textContent = announcement;
    position();
  }

  function update() {
    const current = ++generation;
    if (!input.value.trim()) return close();
    if (index && index.expires > Date.now()) return show(index);
    show();
    loadIndex().then(source => {
      if (current === generation) show(source);
    }).catch(() => {
      if (current === generation) show(undefined, true);
    });
  }

  input.addEventListener("pointerenter", warmIndex);
  input.addEventListener("focus", () => {
    if (input.value.trim()) update();
    else warmIndex();
  });
  input.addEventListener("input", update);
  input.addEventListener("click", () => { if (results.hidden) update(); });
  form.addEventListener("submit", close);
  form.addEventListener("change", event => {
    if (event.target !== input && !results.hidden) update();
  });
  wrapper.addEventListener("keydown", event => {
    if (results.hidden || event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      input.focus({ preventScroll: true });
      close();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const items = [input, ...results.querySelectorAll("a")];
    const active = items.findIndex(item => item === event.target);
    if (active < 0) return;
    event.preventDefault();
    const next = items[(active + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
    next.focus({ preventScroll: true });
    if (next !== input) next.scrollIntoView({ block: "nearest" });
  });
  const outside = (event: Event) => {
    if (!results.hidden && event.target instanceof Node && !wrapper.contains(event.target)) close();
  };
  document.addEventListener("pointerdown", outside);
  document.addEventListener("focusin", outside);
  window.addEventListener("resize", position);
  window.visualViewport?.addEventListener("resize", position);
  window.addEventListener("pagehide", close);
}

function warmIndex() {
  void loadIndex().catch(() => {});
}

document.querySelector("#search-toggle, .finder-toggle")?.addEventListener("pointerenter", warmIndex);
document.querySelectorAll<HTMLInputElement>("input[data-live-search]").forEach(bind);
window.addEventListener("pagehide", () => { index = undefined; });
