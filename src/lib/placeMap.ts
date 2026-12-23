import L from "leaflet";
import { withinReach } from "./nearby";
import { locateOnce } from "./visitorLocation";

const km = document.documentElement.lang === "km";
const container = document.getElementById("cambodia-place-map")!;
const list = document.getElementById("map-list")!;
const filters = document.querySelector<HTMLElement>(".map-filters-row")!;
const types = [...filters.querySelectorAll<HTMLButtonElement>("[data-map-type]")];
const province = filters.querySelector<HTMLSelectElement>("#map-province-filter")!;
const count = document.getElementById("map-result-count")!;
const unit = document.getElementById("map-result-unit")!;
const reset = document.getElementById("map-reset")!;
const view = document.getElementById("map-view")!;
const empty = document.getElementById("map-empty")!;
const nearby = document.querySelector<HTMLButtonElement>("#map-nearby")!;
const nearbyLabel = nearby.querySelector("span")!;
const nearbyStatus = document.getElementById("nearby-status")!;
const originalLabel = nearbyLabel.textContent!;
const originalEmpty = empty.textContent!;
const originalNote = document.getElementById("nearby-note")!;
const distances = new Intl.NumberFormat(km ? "km-KH" : "en", { maximumFractionDigits: 1 });

// The server-rendered list works without map tiles or JavaScript.
const places = [...list.querySelectorAll("li")].map(row => ({
  row,
  lat: Number(row.dataset.lat),
  lng: Number(row.dataset.lng),
  link: row.querySelector("a")!,
  distance: row.querySelector<HTMLElement>(".map-distance")!,
  position: L.latLng(Number(row.dataset.lat), Number(row.dataset.lng)),
}));
type Place = typeof places[number];
let results = places;
let activeType = "";
let listView = false;
let nearest: Place[] | null = null;
let requestId = 0;
let locating = false;

// Let a single swipe scroll the page. Leaflet's two-finger pan and pinch stay available.
const map = L.map(container, {
  dragging: !window.matchMedia("(pointer: coarse)").matches,
  scrollWheelZoom: false,
  zoomAnimation: false,
});
map.attributionControl.setPrefix(false);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors · ODbL · openstreetmap.org/copyright",
}).addTo(map);
const markers = L.layerGroup().addTo(map);

function placePopup(group: Place[]) {
  const popup = document.createElement("div");
  popup.className = "map-popup";
  if (group.length > 1 && map.getZoom() < map.getMaxZoom()) {
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "travel-link";
    zoom.textContent = km ? "ពង្រីកផែនទី" : "Zoom in";
    zoom.addEventListener("click", () => {
      const bounds = L.latLngBounds(group.map(place => place.position));
      const level = Math.max(map.getZoom() + 1, map.getBoundsZoom(bounds, false, L.point(64, 64)));
      map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), level));
      container.focus({ preventScroll: true });
    });
    popup.append(zoom);
  }
  for (const place of group) popup.append(place.link.cloneNode(true));
  return popup;
}

function drawMarkers(focusPlace?: Place) {
  markers.clearLayers();
  // Anchor each group to its first place so later additions never move it into another target.
  const groups: { point: L.Point; members: Place[] }[] = [];
  for (const place of results) {
    const point = map.latLngToLayerPoint(place.position);
    const group = groups.find(g => g.point.distanceTo(point) < 40);
    if (group) group.members.push(place);
    else groups.push({ point, members: [place] });
  }

  for (const { members } of groups) {
    const first = members[0];
    const grouped = members.length > 1;
    const label = grouped
      ? (km ? `${members.length} កន្លែងលើផែនទី` : `${members.length} places in this area`)
      : first.link.querySelector("strong")!.textContent!;
    const marker = L.marker(first.position, {
      title: label,
      icon: L.divIcon({
        className: "map-pin " + (grouped ? "map-group" : "map-" + first.row.dataset.type),
        html: grouped ? String(members.length) : "",
        iconSize: [36, 36],
        popupAnchor: [0, -16],
      }),
    }).addTo(markers);
    const pin = marker.getElement()!;
    pin.setAttribute("aria-label", label);
    pin.setAttribute("aria-expanded", "false");
    marker.bindPopup(() => placePopup(members), {
      maxWidth: 220, minWidth: 150, autoPanPaddingTopLeft: [8, 84],
    });
    marker.on("popupopen", () => {
      pin.setAttribute("aria-expanded", "true");
      const popup = marker.getPopup()!.getElement()!;
      popup.onkeydown = event => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        marker.closePopup();
        pin.focus({ preventScroll: true });
      };
      popup.querySelector<HTMLElement>(".map-popup button, .map-place")?.focus({ preventScroll: true });
    });
    marker.on("popupclose", () => {
      pin.setAttribute("aria-expanded", "false");
      if (marker.getPopup()?.getElement()?.contains(document.activeElement)) pin.focus({ preventScroll: true });
    });
    pin.addEventListener("keydown", event => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      event.stopPropagation();
      marker.openPopup();
    });
    if (focusPlace && members.includes(focusPlace)) marker.openPopup();
  }
}

const redraw = () => drawMarkers();

function render(slug?: string | null) {
  if (nearest) for (const place of places) place.row.hidden = true;
  results = (nearest ?? places).filter(({ row }) => {
    row.hidden = !!((activeType && activeType !== row.dataset.type) ||
      (province.value && province.value !== row.dataset.province));
    return !row.hidden;
  });
  for (const button of types) button.setAttribute("aria-pressed", String(button.dataset.mapType === activeType));
  count.textContent = String(results.length);
  if (!km) unit.textContent = results.length === 1 ? "place" : "places";
  reset.hidden = !activeType && !province.value && !nearest;
  empty.textContent = nearest ? (km
    ? "គ្មានកន្លែងដែលត្រូវនឹងជម្រើសក្នុងចម្ងាយ ៥០ គីឡូម៉ែត្រទេ។ សូមប្ដូរប្រភេទ ឬជ្រើសរើសខេត្ត។"
    : "No matching places within 50 km. Try another type or choose a province.") : originalEmpty;
  empty.hidden = results.length > 0;
  view.hidden = !results.length;
  view.children[0].toggleAttribute("hidden", listView);
  view.children[1].toggleAttribute("hidden", !listView);
  list.hidden = !listView || !results.length;
  container.hidden = listView || !results.length;
  map.off("zoomend", redraw);
  map.closePopup();
  if (container.hidden) return;

  map.invalidateSize({ pan: false });
  const selected = results.find(place => place.row.dataset.slug === slug);
  if (selected) {
    map.setView(selected.position, 15, { animate: false });
    reset.hidden = false;
  } else {
    map.fitBounds(L.latLngBounds(results.map(place => place.position)), {
      padding: [38, 38], maxZoom: 13, animate: false,
    });
  }
  drawMarkers(selected);
  map.on("zoomend", redraw);
}

function readFilters() {
  stopNearby();
  const params = new URLSearchParams(location.search);
  activeType = types.find(button => button.dataset.mapType === params.get("type"))?.dataset.mapType ?? "";
  province.value = params.get("province") ?? "";
  if (province.selectedIndex === -1) province.value = "";
  listView = params.get("view") === "list";
  render(params.get("place"));
}

function stopNearby() {
  requestId++;
  locating = false;
  nearbyLabel.textContent = originalLabel;
  nearbyStatus.textContent = "";
  originalNote.hidden = false;
  if (!nearest) return;
  nearest = null;
  for (const { row, distance } of places) {
    distance.hidden = true;
    distance.textContent = "";
    list.append(row);
  }
}

nearby.addEventListener("click", async () => {
  if (nearest || locating) {
    stopNearby();
    update();
    return;
  }
  const id = ++requestId;
  locating = true;
  nearbyLabel.textContent = km ? "បោះបង់" : "Cancel";
  nearbyStatus.textContent = km ? "កំពុងស្វែងរកទីតាំងរបស់អ្នក…" : "Finding your location…";
  const point = await locateOnce(window.isSecureContext ? navigator.geolocation : undefined);
  // A late response must not undo a manual selection or a cancellation.
  if (id !== requestId) return;
  locating = false;
  if (!point.ok) {
    nearbyLabel.textContent = originalLabel;
    nearbyStatus.textContent = {
      denied: km ? "មិនបានអនុញ្ញាតឱ្យប្រើទីតាំង។ ជ្រើសរើសខេត្ត ឬប្ដូរសិទ្ធិក្នុងកម្មវិធីរុករក។"
        : "Location is blocked. Choose a province or change location access in your browser settings.",
      timeout: km ? "រកទីតាំងមិនទាន់ពេល។ សូមសាកម្ដងទៀត ឬជ្រើសរើសខេត្ត។"
        : "Finding your location took too long. Try again or choose a province.",
      unavailable: km ? "មិនអាចរកទីតាំងបានទេ។ សូមជ្រើសរើសខេត្ត។"
        : "Location is unavailable. Choose a province to browse manually.",
    }[point.reason];
    return;
  }
  const ranked = withinReach(point, places.filter(({ row }) => !row.dataset.restricted));
  nearest = ranked.map(({ place, distance }) => {
    const value = (distance < 0.1 ? "< " : "") + distances.format(Math.max(0.1, distance));
    place.distance.textContent = value + (km ? " គីឡូម៉ែត្រ" : " km");
    place.distance.hidden = false;
    list.append(place.row);
    return place;
  });
  originalNote.hidden = true;
  nearbyLabel.textContent = km ? "បញ្ឈប់ការប្រើទីតាំង" : "Stop using location";
  nearbyStatus.textContent = km
    ? "កន្លែងក្នុងចម្ងាយ ៥០ គីឡូម៉ែត្រ តម្រៀបពីជិតទៅឆ្ងាយ។ ចម្ងាយគិតតាមបន្ទាត់ត្រង់។"
    : "Places within 50 km, nearest first. Distances are approximate and measured in a straight line.";
  province.value = "";
  listView = true;
  update();
});

function update() {
  const url = new URL(location.href);
  url.searchParams.delete("place");
  for (const [key, value] of Object.entries({ type: activeType, province: province.value, view: listView ? "list" : "" })) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.pushState(null, "", url);
  window.dispatchEvent(new Event("filters-changed"));
  render();
}

filters.hidden = false;
document.querySelector<HTMLElement>(".nearby-controls")!.hidden = false;
types.forEach(button => button.addEventListener("click", () => {
  activeType = button.dataset.mapType ?? "";
  update();
}));
province.addEventListener("change", () => {
  stopNearby();
  update();
});
view.addEventListener("click", () => {
  listView = !listView;
  update();
});
reset.addEventListener("click", () => {
  stopNearby();
  activeType = province.value = "";
  update();
  types[0].focus({ preventScroll: true });
});
window.addEventListener("popstate", readFilters);
window.addEventListener("pagehide", stopNearby);
window.addEventListener("pageshow", event => { if (event.persisted) readFilters(); });
readFilters();
