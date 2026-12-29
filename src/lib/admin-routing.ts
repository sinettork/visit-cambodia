const adminHost = "admin.camboquest.site";
const adminPath = /^\/(?:api\/)?admin(?:\/|$)/i;
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
const signInRoutes = new Set(["/admin/login", "/admin/2fa", "/admin/accept-invite", "/api/admin/signin", "/api/admin/logout"]);

interface Deployment {
  dev: boolean;
  environment?: string;
  projectId?: string;
  adminProjectId?: string;
}

export function adminRoute(url: URL, pattern: string, deployment: Deployment) {
  // Check the route Astro actually matched as well as the requested path.
  // This also covers encoded route names and unregistered admin subpaths.
  const admin = adminPath.test(pattern) || adminPath.test(url.pathname);
  const local = deployment.dev && localHosts.has(url.hostname);
  const privateHost = url.origin === "https://" + adminHost &&
    deployment.environment === "production" && !!deployment.adminProjectId &&
    deployment.projectId === deployment.adminProjectId;

  if (!local && !privateHost) {
    return admin || url.hostname === adminHost ? "missing" : "public";
  }
  if (!admin) {
    if (privateHost && url.pathname === "/") return "dashboard";
    if (privateHost && url.pathname.startsWith("/api/")) return "missing";
    return "public";
  }
  // Only exact routes in the authentication flow can run before MFA.
  return signInRoutes.has(pattern) ? "signin" : "staff";
}
