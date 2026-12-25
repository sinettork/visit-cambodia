import type { GeneratedDrafts, GenerationRequest } from "../lib/admin-writer";

export async function requestDrafts(input: GenerationRequest, signal: AbortSignal): Promise<GeneratedDrafts> {
  const response = await fetch("/api/admin/writer", {
    method: "POST", body: new URLSearchParams(input), redirect: "error", signal,
  });
  const result = await response.json();
  if (!response.ok || !result?.drafts) throw new Error(result?.error || "Unable to generate text. Please try again.");
  return result.drafts;
}
