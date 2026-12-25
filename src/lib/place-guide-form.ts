export const guideSections = {
  about: "About", history: "History", highlights: "Highlights", visit_plan: "Visit plan", tips: "Tips",
} as const;
export type GuideKey = `${keyof typeof guideSections}_${"en" | "km"}`;
export type GuideText = Record<GuideKey, string | null>;

export function readPlaceGuide(form: FormData): GuideText {
  const guide = {} as GuideText;
  for (const section of Object.keys(guideSections)) {
    for (const lang of ["en", "km"]) {
      const key = (section + "_" + lang) as GuideKey;
      const value = form.get("guide_" + key);
      guide[key] = typeof value === "string" ? value.trim() || null : null;
    }
  }
  return guide;
}
