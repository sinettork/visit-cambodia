import { readTripList, writeTripList } from "./tripStorage.ts";

const key = "camboquest:passport:v1";
export const stamps = () => readTripList(key);

export function earnStamp() {
  const status = document.querySelector<HTMLElement>("[data-stamp]");
  const slug = status?.dataset.stamp;
  if (!slug) return;
  const items = stamps();
  status.hidden = false;
  if (items.has(slug)) return;
  items.add(slug);
  if (writeTripList(key, [...items])) {
    window.dispatchEvent(new Event("passport-updated"));
  } else status.textContent = status.dataset.unavailable!;
}
