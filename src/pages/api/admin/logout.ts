import { isAdminForm } from "../../../lib/admin-request";
import type { APIRoute } from "astro";
import { createServerSupabase } from "../../../lib/supabase";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const supabase = createServerSupabase({ request, cookies });
  await supabase.auth.signOut({ scope: "local" });
  return redirect("/admin/login", 303);
};
