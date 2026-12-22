import { isAdminForm } from "../../../lib/admin-request";
import type { APIRoute } from "astro";
import { createServerSupabase } from "../../../lib/supabase";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || email.length > 320 || !password || password.length > 4096) return redirect("/admin/login?error=signin", 303);

  const supabase = createServerSupabase({ request, cookies });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return redirect("/admin/login?error=signin", 303);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/admin/login?error=signin", 303);

  const { data: admin } = await supabase.from("admin_users").select("user_id,is_active").eq("user_id", user.id).maybeSingle();
  if (!admin?.is_active) {
    await supabase.auth.signOut();
    return redirect("/admin/login?error=signin", 303);
  }

  return redirect("/admin", 303);
};
