import type { APIRoute } from "astro";
import { restrictedTemples } from "../../data/travel-essentials";
import { getProgram } from "../../lib/partnerships";
import { affiliateClickLimit, readUrlEncodedForm, tooManyRequests } from "../../lib/request-guard";
import { getSupabase } from "../../lib/supabase";
import { sharedLimit } from "../../lib/traffic";

export const POST: APIRoute = async ({ request, clientAddress, url }) => {
  if (request.headers.get("origin") !== url.origin) return new Response(null, { status: 403 });
  const wait = affiliateClickLimit(clientAddress);
  if (wait) return tooManyRequests(wait);
  const form = await readUrlEncodedForm(request, 512);
  if (form instanceof Response) return form;
  const slug = form.get("place");
  const program = form.get("program");
  if (form.size !== 2 || !slug || !/^[a-z0-9-]{1,200}$/.test(slug) || restrictedTemples.has(slug)
    || !program || !getProgram(program)) return new Response(null, { status: 400 });

  const retry = await sharedLimit("affiliate", clientAddress);
  if (retry) return tooManyRequests(retry);
  const { error } = await getSupabase().rpc("record_affiliate_click", { p_slug: slug, p_program: program })
    .abortSignal(AbortSignal.timeout(2500));
  return new Response(null, {
    status: error ? 503 : 204,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
};
