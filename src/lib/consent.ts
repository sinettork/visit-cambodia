export type Choices = { analytics: boolean; ads: boolean };
export const choiceKey = "camboquest:privacy:v1";
export const rememberFor = 180 * 24 * 60 * 60 * 1000;

export function readChoices(raw: string | null, now = Date.now()): Choices | null {
  if (!raw) return null;
  try {
    const { analytics, ads, savedAt } = JSON.parse(raw);
    if (typeof analytics === "boolean" && typeof ads === "boolean" &&
      Number.isSafeInteger(savedAt) && savedAt <= now && now - savedAt < rememberFor) {
      return { analytics, ads };
    }
  } catch { /* Unreadable preferences never count as consent. */ }
  return null;
}

export function permittedTags(page: Choices, choice: Choices | null): Choices {
  return {
    analytics: page.analytics && choice?.analytics === true,
    ads: page.ads && choice?.ads === true,
  };
}

// Only expire known first-party measurement cookies. Keep saved trips and login intact.
export function shouldExpire(name: string, choice: Choices) {
  return (!choice.analytics && /^(?:_ga(?:_[\w-]+)?|_gid|_gat(?:_[\w-]+)?)$/.test(name)) ||
    (!choice.ads && /^(?:__gads|__gpi|__eoi|_gcl_[\w-]+)$/.test(name));
}

export const europeanDefaults = {
  ad_storage: "denied", ad_personalization: "denied",
  ad_user_data: "denied", analytics_storage: "denied",
  region: ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE",
    "IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"],
  wait_for_update: 500,
};

export function googleDefaults(choice: Choices) {
  const ad = choice.ads ? "granted" : "denied";
  return {
    ad_storage: ad, ad_user_data: ad, ad_personalization: ad,
    analytics_storage: choice.analytics ? "granted" : "denied",
  };
}
