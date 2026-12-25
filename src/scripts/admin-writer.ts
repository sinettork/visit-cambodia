import {
  limits, splitReply, writingFields, writingPrompt, type Drafts, type WritingField, type WriterRequest,
} from "../lib/admin-writer";
import { requestDrafts } from "./generate-drafts";

type Language = keyof Drafts;
type Control = HTMLTextAreaElement | HTMLInputElement;
type Pair = Record<Language, Control>;
type Session = {
  original: string;
  notes: string;
  message: string;
  language: string;
  task: string;
  drafts: Drafts;
  undo: Partial<Record<Language, { before: string; after: string }>>;
};

function setupWriter(root: HTMLElement) {
  const dialog = root instanceof HTMLDialogElement ? root : null;
  const field = root.querySelector<HTMLSelectElement>("[data-field]");
  const task = root.querySelector<HTMLSelectElement>("[data-task]")!;
  const language = root.querySelector<HTMLSelectElement>("[data-language]")!;
  const source = root.querySelector<HTMLTextAreaElement>("#writer-source")!;
  const message = root.querySelector<HTMLTextAreaElement>("#writer-request")!;
  const manual = root.querySelector<HTMLTextAreaElement>("[data-manual]")!;
  const feedback = root.querySelector<HTMLElement>("[data-feedback]")!;
  const tip = root.querySelector<HTMLElement>("[data-paste-tip]")!;
  const pairs = new Map<WritingField, Pair>();
  const sessions = new Map<WritingField, Session>();
  let active: WritingField = "general";
  let current: Session;
  let pending: AbortController | undefined;

  function notice(area: HTMLElement, text: string, error = false) {
    area.textContent = text;
    area.classList.toggle("error", error);
  }

  async function copy(text: string, area: HTMLElement) {
    manual.hidden = true;
    manual.value = "";
    try {
      await navigator.clipboard.writeText(text);
      notice(area, area === feedback ? "Prompt copied. Paste it into your AI chat." : "Copied.");
    } catch {
      notice(feedback, "Select and copy this text manually.");
      manual.hidden = false;
      manual.value = text;
      manual.select();
    }
  }

  const boxes = (["en", "km"] as const).map(lang => {
    const box = root.querySelector<HTMLElement>('[data-draft="' + lang + '"]')!;
    const input = box.querySelector("textarea")!;
    const status = box.querySelector<HTMLElement>("[data-status]")!;
    const copyButton = box.querySelector<HTMLButtonElement>("[data-copy]")!;
    const apply = box.querySelector<HTMLButtonElement>("[data-apply]");
    const label = lang === "en" ? "English" : "Khmer";

    function update() {
      box.hidden = language.value !== "both" && language.value !== lang;
      copyButton.disabled = !input.value.trim();
      const target = pairs.get(active)?.[lang];
      if (!apply || !target) return;
      const undo = current.undo[lang];
      if (undo && target.value !== undo.after) delete current.undo[lang];
      apply.textContent = current.undo[lang] && input.value.trim() === target.value ? "Undo" : target.value ? "Replace" : "Insert";
      apply.setAttribute("aria-label", apply.textContent + " " + label);
      apply.disabled = !input.value.trim();
    }

    input.addEventListener("input", () => {
      current.drafts[lang] = input.value;
      notice(status, "");
      update();
    });
    input.addEventListener("paste", event => {
      if (language.value !== "both") return;
      const drafts = splitReply(event.clipboardData?.getData("text/plain") ?? "");
      if (!drafts) return;
      event.preventDefault();
      if ((current.drafts.en || current.drafts.km) && !confirm("Replace both working drafts? The form stays unchanged.")) return;
      current.drafts = drafts;
      showDrafts();
      notice(status, "Both drafts are ready to review.");
    });
    copyButton.addEventListener("click", () => void copy(input.value.trim(), status));
    apply?.addEventListener("click", () => {
      const target = pairs.get(active)?.[lang];
      if (!target || target.matches(":disabled") || target.readOnly) return notice(status, "This field is read-only.", true);
      const undo = current.undo[lang];
      if (undo && apply.textContent === "Undo") {
        if (target.value !== undo.after) {
          update();
          return notice(status, "The form has changed. Undo skipped.", true);
        }
        target.value = undo.before;
        delete current.undo[lang];
        notice(status, "Original text restored.");
      } else {
        const text = (target instanceof HTMLInputElement ? input.value.replace(/[\r\n]+/g, " ") : input.value).trim();
        if (!text || text === target.value) return notice(status, "No change to apply.");
        if (target.maxLength >= 0 && text.length > target.maxLength) {
          return notice(status, "Shorten the draft to " + target.maxLength + " characters.", true);
        }
        if (target.value && !confirm("Replace the current " + label + " text in this field?")) return;
        current.undo[lang] = { before: target.value, after: text };
        target.value = text;
        notice(status, label + " applied. Review before saving.");
      }
      target.dispatchEvent(new Event("input", { bubbles: true }));
      update();
    });
    return { lang, input, update, status };
  });

  function showDrafts() {
    tip.hidden = language.value !== "both";
    for (const { lang, input, update, status } of boxes) {
      input.value = current.drafts[lang];
      notice(status, "");
      update();
    }
  }

  function remember() {
    Object.assign(current, { notes: source.value, message: message.value, language: language.value, task: task.value });
  }

  function openField(id: WritingField) {
    active = id;
    const pair = pairs.get(id);
    const name = id !== "name" ? pairs.get("name") : undefined;
    const original = [
      name && [name.en.value, name.km.value].filter(Boolean).join(" · "),
      pair?.en.value && "English — " + pair.en.value,
      pair?.km.value && "ខ្មែរ — " + pair.km.value,
    ].filter(Boolean).join("\n");
    current = sessions.get(id) ?? {
      original, notes: original, message: "", task: "write", language: "both", drafts: { en: "", km: "" }, undo: {},
    };
    if (current.notes === current.original) current.notes = original;
    current.original = original;
    sessions.set(id, current);
    source.value = current.notes;
    message.value = current.message;
    task.value = current.task;
    language.value = current.language;
    manual.hidden = true;
    manual.value = "";
    notice(feedback, "");
    showDrafts();
  }

  language.addEventListener("change", showDrafts);
  for (const el of [source, message, language, task]) el.addEventListener("input", () => {
    notice(feedback, "");
    manual.hidden = true;
    manual.value = "";
  });
  function prepare(): WriterRequest | void {
    if (!source.value.trim() && !message.value.trim()) {
      message.focus();
      return notice(feedback, "Add some notes or a request first.", true);
    }
    if (source.value.length > limits.source) {
      source.focus();
      return notice(feedback, "Use up to 6,000 characters of source text.", true);
    }
    return {
      field: active, language: language.value as WriterRequest["language"], task: task.value as WriterRequest["task"],
      source: source.value.trim(), message: message.value.trim(),
    };
  }
  root.querySelector("[data-prompt]")!.addEventListener("click", () => {
    const input = prepare();
    if (input) void copy(writingPrompt(input), feedback);
  });
  const generate = root.querySelector<HTMLButtonElement>("[data-generate]")!;
  generate.addEventListener("click", async () => {
    if (pending) return pending.abort();
    const input = prepare();
    if (!input) return;
    const selected = boxes.filter(box => input.language === "both" || input.language === box.lang);
    if (selected.some(box => box.input.value.trim()) && !confirm("Replace the selected working drafts? Applied text stays in the form.")) return;
    const controller = pending = new AbortController();
    const controls = root.querySelectorAll<HTMLButtonElement | HTMLTextAreaElement | HTMLSelectElement>(
      "select, textarea, [data-reset], [data-apply], [data-copy], [data-prompt]");
    for (const el of controls) el.disabled = true;
    generate.textContent = "Stop";
    notice(feedback, "Writing with Gemini…");
    try {
      const drafts = await requestDrafts(input, controller.signal);
      if (controller.signal.aborted) return;
      const result = drafts[active];
      if (!result) throw new Error("No draft for this field. Add more notes.");
      for (const box of selected) current.drafts[box.lang] = result[box.lang];
      notice(feedback, "Draft ready for review.");
    } catch (error) {
      notice(feedback, controller.signal.aborted ? "Stopped." : error instanceof Error ? error.message : "Unable to generate text.", true);
    } finally {
      pending = undefined;
      generate.textContent = "Generate";
      for (const el of controls) el.disabled = false;
      showDrafts();
    }
  });
  root.querySelector("[data-reset]")!.addEventListener("click", () => {
    if ((current.drafts.en || current.drafts.km || message.value || source.value !== current.original || Object.keys(current.undo).length)
      && !confirm("Clear notes, drafts and undo for this field? Applied text stays in the form.")) return;
    sessions.delete(active);
    openField(active);
    message.focus();
  });
  if (!dialog || !field) return openField("general");

  const form = document.querySelector<HTMLFormElement>(".admin-content form[method=post]");
  if (!form) return;
  const groups = new Map<Element, WritingField[]>();
  for (const id of Object.keys(writingFields) as WritingField[]) {
    const en = form.elements.namedItem(id + "_en");
    const km = form.elements.namedItem(id + "_km");
    if (!(en instanceof HTMLInputElement || en instanceof HTMLTextAreaElement) ||
        !(km instanceof HTMLInputElement || km instanceof HTMLTextAreaElement) || en.matches(":disabled") || km.matches(":disabled")) continue;
    const group = en.closest('[id^="editor-section-"], #event-details') ?? en.closest(".row")?.parentElement;
    const heading = group?.querySelector("h2") ?? document.querySelector(".admin-content h1");
    if (!heading) continue;
    pairs.set(id, { en, km });
    if (!groups.has(heading)) groups.set(heading, []);
    groups.get(heading)!.push(id);
  }
  const template = document.querySelector<HTMLTemplateElement>("#writer-trigger")!;
  for (const [heading, fields] of groups) {
    const trigger = template.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
    trigger.setAttribute("aria-label", "AI writer for " + heading.textContent?.trim());
    heading.before(trigger);
    let last = fields[0];
    for (const id of fields) {
      for (const el of Object.values(pairs.get(id)!)) el.addEventListener("focus", () => { last = id; });
    }
    trigger.addEventListener("click", () => {
      field.replaceChildren(...fields.map(id => new Option(writingFields[id], id)));
      field.value = last;
      field.onchange = () => {
        remember();
        last = field.value as WritingField;
        openField(last);
      };
      openField(last);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  dialog.querySelector("[data-dismiss]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    pending?.abort();
    remember();
  });
}

const writer = document.querySelector<HTMLElement>("#writer");
if (writer) setupWriter(writer);
