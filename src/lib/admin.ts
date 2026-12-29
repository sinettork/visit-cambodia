import { createServerSupabase } from "./supabase";

export type AdminRole = "super_admin" | "admin" | "editor";

export function adminRoleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1).replaceAll("_", " ");
}

type Cookies = Parameters<typeof createServerSupabase>[0]["cookies"];

// Share one verification and Supabase client between middleware and the
// handler. A different request must always revalidate membership and MFA.
const sessions = new WeakMap<Request, ReturnType<typeof loadStaffSession>>();

export function getStaffSession(request: Request, cookies: Cookies) {
  let session = sessions.get(request);
  if (!session) {
    session = loadStaffSession(request, cookies);
    sessions.set(request, session);
  }
  return session;
}

// Only the sign-in flow may use a password-only session. The own-row
// policy lets staff check membership before they have an MFA code.
async function loadStaffSession(request: Request, cookies: Cookies) {
  const supabase = createServerSupabase({ request, cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, staff: null, verified: false };

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id,display_name,role,is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin?.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    return { supabase, user: null, staff: null, verified: false };
  }

  // getUser above validates this request's access token with Supabase.
  // Enrolled factors alone do not prove MFA for the current session.
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const verified = data?.currentLevel === "aal2" &&
    user.factors?.some(f => f.factor_type === "totp" && f.status === "verified") === true;
  return { supabase, user, verified, staff: admin as { user_id: string; display_name: string; role: AdminRole; is_active: boolean } };
}

export async function getAdminContext(request: Request, cookies: Cookies) {
  const { supabase, user, staff, verified } = await getStaffSession(request, cookies);
  if (!user || !staff || !verified) return { supabase, user: null, admin: null };
  return { supabase, user, admin: staff };
}

export function isAdminRole(role: AdminRole) {
  return role === "super_admin" || role === "admin";
}
