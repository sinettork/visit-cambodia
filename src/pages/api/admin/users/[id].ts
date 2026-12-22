import type { APIRoute } from "astro";
import { getAdminContext } from "../../../../lib/admin";

const roles = new Set(["super_admin", "admin", "editor"]);
const userIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const POST: APIRoute = async ({ request, cookies, params, redirect }) => {
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);
  if (context.admin.role !== "super_admin") return redirect("/admin/users?error=forbidden", 303);

  const userId = params.id ?? "";
  if (!userIdPattern.test(userId)) return redirect("/admin/users", 303);

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
    } catch {
      return new Response("Forbidden", { status: 403 });
    }
  }

  const form = await request.formData();
  const role = String(form.get("role") ?? "");
  const isActiveValue = String(form.get("is_active") ?? "");
  if (!roles.has(role) || !["true", "false"].includes(isActiveValue)) {
    return redirect("/admin/users?error=invalid-input", 303);
  }

  const { data: updated, error } = await context.supabase.rpc("update_admin_user", {
    p_user_id: userId,
    p_role: role,
    p_is_active: isActiveValue === "true",
  });
  if (error || !updated) {
    if (userId === context.user.id) return redirect("/admin/users?error=self-update", 303);
    if (error?.message.includes("last_active_super_admin")) return redirect("/admin/users?error=last-super-admin", 303);
    return redirect("/admin/users?error=save-failed", 303);
  }

  await context.supabase.from("admin_audit_log").insert({
    admin_user_id: context.user.id,
    entity_type: "admin_user",
    entity_id: null,
    action: "update_admin_user",
    changed_fields: ["role", "is_active"],
  });

  return redirect("/admin/users?saved=1", 303);
};
