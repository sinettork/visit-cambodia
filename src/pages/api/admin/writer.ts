import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { getAdminContext, isAdminRole } from "../../../lib/admin";
import { isAdminForm } from "../../../lib/admin-request";
import { readGeneration } from "../../../lib/admin-writer";
import { generateDrafts, GeminiError } from "../../../lib/gemini-writer";
import { readUrlEncodedForm, rollingLimit } from "../../../lib/request-guard";
import { sharedLimit } from "../../../lib/traffic";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
const fail = (error: string, status: number) => Response.json({ error }, { status, headers });
const limit = rollingLimit(10, 60_000);

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAdminForm(request)) return fail("Reload the admin page and try again.", 403);
  const { user, admin } = await getAdminContext(request, cookies);
  if (!user || !admin) return fail("Sign in to Admin to generate text.", 401);
  const data = await readUrlEncodedForm(request, 128 * 1024);
  if (data instanceof Response) return fail("Check the size and format of your notes.", data.status);
  const input = readGeneration(data);
  if (!input) return fail("Check your selection and the length of your notes.", 400);
  if (input.field === "title" && !isAdminRole(admin.role)) return fail("Banner access required.", 403);
  const key = getSecret("GEMINI_API_KEY")?.trim();
  if (!key) return fail("Set GEMINI_API_KEY on the server and restart to enable Gemini.", 503);
  const wait = limit(user.id) || await sharedLimit("writer", user.id);
  if (wait) return fail("Wait " + wait + " seconds before generating again.", 429);
  try {
    const drafts = await generateDrafts(input, key);
    return Response.json({ drafts }, { headers });
  } catch (error) {
    if (error instanceof GeminiError) return fail(error.message, error.status);
    if (error instanceof Error && error.name === "TimeoutError") return fail("Gemini timed out. Try shorter notes.", 504);
    return fail("Unable to reach Gemini. Your drafts are unchanged.", 502);
  }
};
