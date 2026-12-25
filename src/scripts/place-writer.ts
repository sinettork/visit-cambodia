import { limits, placeFields, writingFields, type PlaceField } from "../lib/admin-writer";
import { requestDrafts } from "./generate-drafts";

function setupPlaceWriter(form: HTMLFormElement, dialog: HTMLDialogElement) {
  const notes = dialog.querySelector<HTMLTextAreaElement>("#place-notes")!;
  const instructions = dialog.querySelector<HTMLTextAreaElement>("#place-instructions")!;
  const run = dialog.querySelector<HTMLButtonElement>("[data-run]")!;
  const results = dialog.querySelector<HTMLElement>("[data-results]")!;
  const jobStatus = dialog.querySelector<HTMLElement>("[data-job-status]")!;
  const applyStatus = dialog.querySelector<HTMLElement>("[data-apply-status]")!;
  const apply = dialog.querySelector<HTMLButtonElement>("[data-fill]")!;
  const undo = dialog.querySelector<HTMLButtonElement>("[data-undo]")!;
  const inputs = placeFields.flatMap(id => {
    const row = dialog.querySelector<HTMLElement>('[data-result="' + id + '"]')!;
    return (["en", "km"] as const).map(lang => ({
      id, lang, row,
      target: form.querySelector<HTMLTextAreaElement>('[name="' + id + '_' + lang + '"]')!,
      draft: row.querySelector<HTMLTextAreaElement>('[data-text="' + lang + '"]')!,
      include: row.querySelector<HTMLInputElement>('[data-include="' + lang + '"]')!,
    }));
  });
  let changes: { target: HTMLTextAreaElement; before: string; after: string }[] = [];
  let pending: AbortController | undefined;
  let previousSource = "";

  function status(el: HTMLElement, text: string, error = false) {
    el.textContent = text;
    el.classList.toggle("error", error);
  }

  function sourceText() {
    const province = form.querySelector<HTMLSelectElement>('[name="province_id"]');
    const name = ["name_en", "name_km"].map(key => form.querySelector<HTMLInputElement>('[name="' + key + '"]')?.value.trim())
      .filter(Boolean).join(" · ");
    return [
      name,
      province?.value && province.selectedOptions[0]?.textContent?.trim(),
      ...inputs.map(({ id, lang, target }) => target.value.trim() && writingFields[id] + " (" + lang + ") — " + target.value.trim()),
    ].filter(Boolean).join("\n");
  }

  const selected = () => inputs.filter(item => item.include.checked && item.draft.value.trim());
  function refresh() {
    const count = selected().length;
    apply.textContent = count === inputs.length ? "Apply all" : "Apply selected (" + count + ")";
    apply.disabled = !count || Boolean(pending);
    undo.hidden = changes.length === 0;
    undo.disabled = Boolean(pending);
  }

  document.querySelector("[data-place-writer]")!.addEventListener("click", () => {
    if (inputs.some(item => !item.target || item.target.matches(":disabled"))) return;
    const source = sourceText();
    if (notes.value === previousSource) notes.value = source;
    previousSource = source;
    dialog.showModal();
    dialog.scrollTop = 0;
    if (notes.value.length > limits.place) status(jobStatus, "Shorten the notes to 12,000 characters before generating.", true);
  });
  dialog.querySelector("[data-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => pending?.abort());
  results.addEventListener("input", () => {
    status(applyStatus, "");
    refresh();
  });

  run.addEventListener("click", async () => {
    if (pending) return pending.abort();
    const source = notes.value.trim();
    if (!source || source.length > limits.place) {
      notes.focus();
      return status(jobStatus, "Enter the place name and verified notes, up to 12,000 characters.", true);
    }
    if (!results.hidden && !confirm("Generate new drafts for all sections? The form will stay unchanged.")) return;
    const controller = pending = new AbortController();
    notes.disabled = instructions.disabled = true;
    results.inert = true;
    run.textContent = "Stop";
    refresh();
    status(jobStatus, "Writing six sections in English and Khmer…");
    try {
      const drafts = await requestDrafts({ field: "place", task: "write", language: "both",
        source, message: instructions.value.trim() }, controller.signal);
      if (controller.signal.aborted) return;
      const missing = new Set<PlaceField>();
      for (const { id, lang, row, draft, include } of inputs) {
        const pair = drafts[id];
        if (!pair) missing.add(id);
        row.querySelector<HTMLElement>("[data-missing]")!.hidden = !!pair;
        draft.value = pair?.[lang] ?? "";
        include.checked = !!draft.value;
      }
      results.hidden = false;
      status(applyStatus, "");
      status(jobStatus, missing.size
        ? "More information needed for " + [...missing].map(id => writingFields[id]).join(", ") + "."
        : "Six sections ready for review.");
      results.scrollIntoView({ block: "start" });
    } catch (error) {
      status(jobStatus, controller.signal.aborted ? "Stopped." : error instanceof Error ? error.message : "Unable to generate text.", true);
    } finally {
      pending = undefined;
      notes.disabled = instructions.disabled = false;
      results.inert = false;
      run.textContent = "Generate all content";
      refresh();
    }
  });

  function setText(target: HTMLTextAreaElement, text: string) {
    target.value = text;
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }

  apply.addEventListener("click", () => {
    const next = selected().map(({ target, draft }) => ({ target, before: target.value, after: draft.value.trim() }))
      .filter(change => change.before !== change.after);
    if (!next.length) return status(applyStatus, "These fields already match.");
    if (next.some(({ target, after }) => target.matches(":disabled") || target.readOnly
      || (target.maxLength >= 0 && after.length > target.maxLength))) {
      return status(applyStatus, "Check the selected fields and their lengths. No changes applied.", true);
    }
    const existing = next.filter(change => change.before.trim()).length;
    if (existing && !confirm("Replace existing text in " + existing + " selected field(s)? Review before saving.")) return;
    for (const { target, after } of next) setText(target, after);
    changes = next;
    const optional = form.querySelector<HTMLDetailsElement>(".admin-optional-fields");
    if (optional) optional.open = true;
    refresh();
    status(applyStatus, "Updated " + changes.length + " fields. Close and save the form when ready.");
  });
  undo.addEventListener("click", () => {
    let skipped = 0;
    for (const { target, before, after } of changes) {
      if (target.value !== after || target.matches(":disabled") || target.readOnly) skipped++;
      else setText(target, before);
    }
    changes = [];
    refresh();
    status(applyStatus, skipped ? "Restored original text except " + skipped + " fields edited later." : "Original text restored.");
  });
}

const form = document.querySelector<HTMLFormElement>(".admin-editor-form");
const dialog = document.querySelector<HTMLDialogElement>("#place-writer");
if (form && dialog) setupPlaceWriter(form, dialog);
