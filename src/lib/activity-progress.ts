// Keep an attempt with its browser history entry. Starting a new visit or
// copying the page link should never pass along the visitor's answers.
export type ActivityProgress = {
  step: number;
  answers?: number[];
  correct?: boolean;
  tried?: number[];
};

const languageKey = "camboquest:activity-language";

export function rememberProgress(progress: ActivityProgress) {
  try {
    history.replaceState({ ...history.state, activityProgress: progress }, "");
  } catch { /* The activity can continue even if browser history is restricted. */ }
}

export function restoreProgress(): ActivityProgress | undefined {
  // A language switch creates a new entry. Pass only that attempt to the
  // translated page, in the same tab, without adding anything to its URL.
  document.querySelectorAll<HTMLAnchorElement>("header a[hreflang]").forEach(link => {
    link.addEventListener("click", event => {
      const progress = history.state?.activityProgress;
      if (!progress || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      try {
        sessionStorage.setItem(languageKey, JSON.stringify({ path: link.pathname, progress, time: Date.now() }));
      } catch { /* Storage is optional. */ }
    });
  });
  try {
    const pending = sessionStorage.getItem(languageKey);
    if (pending) {
      sessionStorage.removeItem(languageKey);
      const { path, progress, time } = JSON.parse(pending);
      if (path === location.pathname && Date.now() - time < 60000 && !history.state?.activityProgress) {
        rememberProgress(progress);
      }
    }
  } catch { /* Ignore invalid or unavailable session storage. */ }
  return history.state?.activityProgress;
}
