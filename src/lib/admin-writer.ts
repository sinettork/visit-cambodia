// Only public-facing bilingual fields are eligible. Never collect the parent form.
export const writingFields = {
  general: "Travel content",
  name: "Name",
  summary: "Summary",
  access: "Getting there",
  image_alt: "Image alt text",
  guide_about: "About",
  guide_history: "Place history",
  guide_highlights: "Highlights",
  guide_visit_plan: "Visit plan",
  guide_tips: "Traveler tips",
  banner_image_alt: "Province image alt text",
  overview: "Overview",
  history: "Province history",
  culture: "Culture",
  travel: "Travel plan",
  attractions: "Things to do",
  stay_guide: "Stay guide",
  food_guide: "Food guide",
  title: "Event banner title",
} as const;
export type WritingField = keyof typeof writingFields;
export const writingTasks = {
  write: "Write a draft",
  ideas: "Suggest ideas",
  improve: "Improve writing",
  shorten: "Make shorter",
  translate: "Translate",
} as const;
export const languages = { both: "English + ខ្មែរ", km: "ខ្មែរ", en: "English" } as const;
export type WriterRequest = {
  field: WritingField;
  task: keyof typeof writingTasks;
  language: keyof typeof languages;
  source: string;
  message: string;
};
export type Drafts = Record<"en" | "km", string>;
export const placeFields = ["summary", "guide_about", "guide_history", "guide_highlights", "guide_visit_plan", "guide_tips"] as const;
export type PlaceField = typeof placeFields[number];
export type GenerationRequest = WriterRequest | {
  field: "place"; task: "write"; language: "both"; source: string; message: string;
};
export type GeneratedDrafts = Partial<Record<WritingField, Drafts>>;
export const limits = { source: 6000, message: 1500, place: 12000 };

export function readGeneration(data: URLSearchParams): GenerationRequest | null {
  const field = data.get("field") ?? "";
  const task = data.get("task") ?? "";
  const language = data.get("language") ?? "";
  const source = data.get("source")?.trim() ?? "";
  const message = data.get("message")?.trim() ?? "";
  if (message.length > limits.message || (!source && !message)) return null;
  if (field === "place") {
    if (task !== "write" || language !== "both" || !source || source.length > limits.place) return null;
    return { field, task, language, source, message };
  }
  if (!Object.hasOwn(writingFields, field) || !Object.hasOwn(writingTasks, task)
    || !Object.hasOwn(languages, language) || source.length > limits.source) return null;
  return { field, task, language, source, message } as WriterRequest;
}

// Only split two unambiguous, labelled blocks. Plain pasted text stays in its own box.
export function splitReply(text: string): Drafts | null {
  const lines = text.trim().split(/\r?\n/);
  const blocks: Record<keyof Drafts, string[]> = { en: [], km: [] };
  let lang: keyof Drafts | undefined;
  for (const line of lines) {
    const label = line.match(/^\s*(?:#{1,4}\s+)?(?:\*\*)?(EN|English|KM|Khmer|ខ្មែរ|ភាសាខ្មែរ)(?:\*\*)?\s*[:៖](?:\*\*)?\s*(.*)$/i);
    if (label) {
      lang = /^en/i.test(label[1]) ? "en" : "km";
      if (blocks[lang].length) return null;
      blocks[lang].push(label[2]);
    } else if (lang) blocks[lang].push(line);
    else return null;
  }
  const en = blocks.en.join("\n").trim();
  const km = blocks.km.join("\n").trim();
  return en && km ? { en, km } : null;
}

export function draftLimit(field: WritingField) {
  if (field === "title") return 150;
  if (field === "name") return 120;
  if (field.endsWith("_alt")) return 240;
  return 3000;
}

export function writingPrompt(request: WriterRequest) {
  const { field, language, source, message, task } = request;
  return [
    "Help write visitor information for CamboQuest, a Cambodia travel guide.",
    writingTasks[task] + " for " + writingFields[field] + " in " + languages[language] + ".",
    "Use only supplied facts. Preserve place names, dates and numbers. Ask about missing facts instead of guessing.",
    language === "both"
      ? "Use natural Cambodian Khmer and clear English. Keep both versions consistent."
      : language === "km" ? "Write only in natural Cambodian Khmer." : "Write only in clear English.",
    task === "ideas" && "Suggest three distinct angles the editor could develop.",
    task === "translate" && "Translate the supplied text faithfully, keeping its tone and meaning.",
    (field === "name" || field === "title") && "Use one short line per language for the final text.",
    "Maximum " + draftLimit(field) + " characters per language.",
    field.endsWith("_alt") && "Use only the editor's image description. Ask if it is missing.",
    language === "both"
      ? "Return exactly two plain text sections. Start the English section with EN: and the Khmer section with KM: on separate lines. Omit any preamble."
      : "Return only the requested text without a language heading.",
    source && "Editor notes and current text\n" + source,
    message && "Request\n" + message,
  ].filter(Boolean).join("\n\n");
}
