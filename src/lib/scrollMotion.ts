// Keep content visible by default. Only opt in sections marked for a scroll reveal.
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

const root = document.documentElement;

// Carry a visible card's photo into the place page. All links keep native navigation.
window.addEventListener("pageswap", ({ activation, viewTransition }) => {
  if (!viewTransition) return;
  const skip = () => {
    // An intentional skip rejects ready, sometimes only after a cached page is restored.
    viewTransition.ready.catch(() => {});
    viewTransition.skipTransition();
  };
  if (!motion.matches || activation?.navigationType !== "push") return skip();
  const link = Array.from(document.querySelectorAll<HTMLAnchorElement>("main a.destination-tile, main a.place-picture"))
    .find(card => card.href === activation.entry?.url && card.getClientRects().length);
  const photo = link?.matches(".place-picture") ? link : link?.querySelector<HTMLElement>(".tile-photo");
  if (!photo?.querySelector("img")?.naturalWidth) return skip();
  const bounds = photo.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return skip();
  photo.style.viewTransitionName = "destination-photo";
  const clear = () => photo.style.removeProperty("view-transition-name");
  viewTransition.finished.then(clear, clear);
});

// Sequence only peers entering on the same row. Reading order and tab order stay fixed.
function revealRow(row: HTMLElement[]) {
  const style = root.dataset.motion;
  row.forEach((item, index) => {
    let order = index;
    if (style === "glide") order = row.length - 1 - index;
    if (style === "unfold") order = Math.floor(Math.abs(index - (row.length - 1) / 2));
    if (order) item.style.setProperty("--travel-order", String(Math.min(order, 3)));
    item.classList.add("travel-enter");
  });
}

let observer: IntersectionObserver | undefined;
function watchReveals() {
  observer?.disconnect();
  document.querySelectorAll<HTMLElement>("[data-reveal].travel-enter").forEach(item => {
    item.classList.remove("travel-enter");
    item.style.removeProperty("--travel-order");
  });
  if (!motion.matches || !("IntersectionObserver" in window)) return;

  let initialView = true;
  observer = new IntersectionObserver((entries, current) => {
    const rows = new Map<number, HTMLElement[]>();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const item = entry.target as HTMLElement;
      current.unobserve(item);
      // Keep the current view still on load, history restoration and anchor jumps.
      const top = Math.round(entry.boundingClientRect.top);
      if (initialView || top < 0 || item.matches(":focus-within, :target") || item.querySelector(":target")) continue;
      const row = rows.get(top) ?? [];
      row.push(item);
      rows.set(top, row);
    }
    initialView = false;
    rows.forEach(revealRow);
  });

  for (const item of document.querySelectorAll("[data-reveal]")) observer.observe(item);
}

watchReveals();
motion.addEventListener("change", watchReveals);
window.addEventListener("pageshow", event => {
  if (event.persisted) watchReveals();
});
