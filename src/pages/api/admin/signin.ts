import { isAdminForm } from "../../../lib/admin-request";
import { readAdminForm, signInLimit, tooManyRequests } from "../../../lib/request-guard";
import type { APIRoute } from "astro";
import { createServerSupabase } from "../../../lib/supabase";
import { sharedLimit } from "../../../lib/traffic";

export const POST: APIRoute = async ({ request, cookies, redirect, clientAddress }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const wait = signInLimit(clientAddress);
  if (wait) return tooManyRequests(wait);
  const form = await readAdminForm(request);
  if (form instanceof Response) return form;
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || email.length > 320 || !password || password.length > 4096) return redirect("/admin/login?error=signin", 303);

  const retry = await sharedLimit("signin", clientAddress);
  if (retry) return tooManyRequests(retry);
  const supabase = createServerSupabase({ request, cookies });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.status === 429) return tooManyRequests(60);
  if (error) return redirect("/admin/login?error=signin", 303);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/admin/login?error=signin", 303);

  const { data: admin } = await supabase.from("admin_users").select("user_id,is_active").eq("user_id", user.id).maybeSingle();
  if (!admin?.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    return redirect("/admin/login?error=signin", 303);
  }

  return redirect("/admin/2fa", 303);
};
