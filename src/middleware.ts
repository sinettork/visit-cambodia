import { defineMiddleware } from "astro:middleware";
import { getAdminContext } from "./lib/admin";
import { adminRoute } from "./lib/admin-routing";

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, routePattern, request, cookies } = context;
  const route = adminRoute(url, routePattern, {
    dev: import.meta.env.DEV,
    environment: process.env.VERCEL_ENV,
    projectId: process.env.VERCEL_PROJECT_ID,
    adminProjectId: process.env.CAMBOQUEST_ADMIN_PROJECT_ID,
  });
  if (route === "public") return next();

  const handle = async () => {
    if (route === "missing") {
      if (request.method === "GET" && !url.pathname.startsWith("/api/")) return next("/404");
      return new Response("Not Found", { status: 404 });
    }
    if (route === "dashboard") return context.redirect("/admin", 303);
    if (route === "staff") {
      const { admin } = await getAdminContext(request, cookies);
      if (!admin) {
        // Preserve the login redirect for browser form submissions.
        const form = /^\/api\/admin\/(media|places|provinces|users)(\/|$)/.test(routePattern);
        if (routePattern.startsWith("/api/") && !form) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        return context.redirect("/admin/login", 303);
      }
    }
    return next();
  };

  const response = await handle();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
});
