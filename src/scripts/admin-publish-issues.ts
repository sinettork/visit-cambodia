import { missingPlacePublishFields, missingProvincePublishFields, parseSourceUrls } from "../lib/admin-publishing";

// Use the same checks as the save endpoints so an incomplete publish stays on this form.
export function findPublishIssues(form: HTMLFormElement) {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  const shared = {
    name_en: text("name_en"), name_km: text("name_km"),
    source_urls: parseSourceUrls(data.get("source_urls")),
  };
  if (form.id === "province-editor-form") {
    return missingProvincePublishFields({
      ...shared, guide: Object.fromEntries(data),
      banner_image_url: text("banner_image_url"),
      banner_image_alt_en: text("banner_image_alt_en"), banner_image_alt_km: text("banner_image_alt_km"),
    });
  }
  const missing = missingPlacePublishFields({
    ...shared, summary_en: text("summary_en"), summary_km: text("summary_km"),
    image_url: text("image_url"), image_alt_en: text("image_alt_en"), image_alt_km: text("image_alt_km"),
  });
  const province = form.querySelector<HTMLSelectElement>('[name="province_id"]');
  if (province?.selectedOptions[0]?.dataset.draft) missing.push("province_id");
  return missing;
}

export function showPublishIssues(form: HTMLFormElement, fields: string[], labels: Record<string, string>) {
  const notice = form.querySelector<HTMLElement>("[data-publish-alert]")!;
  const list = notice.querySelector("ul")!;
  list.replaceChildren();
  for (const field of new Set(fields)) {
    if (!Object.hasOwn(labels, field)) continue;
    const input = form.elements.namedItem(field);
    if (!(input instanceof HTMLElement)) continue;
    const item = document.createElement("li");
    const jump = document.createElement("button");
    jump.type = "button";
    jump.className = "btn-link";
    jump.textContent = labels[field];
    jump.addEventListener("click", () => {
      input.focus({ preventScroll: true });
      input.scrollIntoView({ block: "center" });
    });
    item.append(jump);
    list.append(item);
  }
  notice.hidden = !list.childElementCount;
  if (notice.hidden) return;
  notice.focus({ preventScroll: true });
  notice.scrollIntoView({ block: "start" });
}
