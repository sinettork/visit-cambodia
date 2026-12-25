const finder = document.querySelector<HTMLFormElement>("#admin-finder")!;
const query = finder.querySelector("input")!;
const toggle = document.querySelector<HTMLButtonElement>(".finder-toggle");

function setOpen(open: boolean) {
  finder.classList.toggle("is-open", open);
  toggle?.setAttribute("aria-expanded", String(open));
  if (open) query.focus();
}
toggle?.addEventListener("click", () => setOpen(!finder.classList.contains("is-open")));
finder.addEventListener("keydown", event => {
  if (!event.defaultPrevented && !event.isComposing && event.key === "Escape" && finder.classList.contains("is-open")) {
    event.preventDefault();
    setOpen(false);
    toggle?.focus();
  }
});
function closeOutside(event: Event) {
  if (event.target instanceof Node && !finder.contains(event.target) && !toggle?.contains(event.target)) setOpen(false);
}
document.addEventListener("pointerdown", closeOutside);
document.addEventListener("focusin", closeOutside);
