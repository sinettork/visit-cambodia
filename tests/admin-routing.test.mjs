import assert from "node:assert/strict";
import test from "node:test";
import { adminRoute } from "../src/lib/admin-routing.ts";

const deployment = {
  dev: false, environment: "production", projectId: "prj_staff", adminProjectId: "prj_staff",
};
const origin = "https://admin.camboquest.site";
const decision = (path, options = deployment, host = origin, pattern = path) =>
  adminRoute(new URL(path, host), pattern, options);

test("only HTTPS on the designated production project can serve staff routes", () => {
  for (const host of ["http://admin.camboquest.site", origin + ":8443", origin + ".example.com",
    "https://camboquest.site", "https://www.camboquest.site", "https://preview.vercel.app"]) {
    assert.equal(decision("/admin/login", deployment, host), "missing");
  }
  for (const overrides of [{ environment: "preview" }, { projectId: "prj_public" },
    { adminProjectId: "" }, { adminProjectId: undefined, projectId: undefined }]) {
    assert.equal(decision("/api/admin/signin", { ...deployment, ...overrides }), "missing");
  }
  assert.equal(decision("/"), "dashboard");
  assert.equal(decision("/api/automation/assistant"), "missing");
});

test("an exact sign-in allowlist leaves all other admin handlers behind MFA", () => {
  for (const path of ["/admin/login", "/admin/2fa", "/admin/accept-invite", "/api/admin/signin", "/api/admin/logout"]) {
    assert.equal(decision(path), "signin");
  }
  for (const path of ["/admin", "/admin/writer", "/admin/login/other", "/admin/accept-invite/other", "/admin/users", "/api/admin/signin-extra", "/api/admin/new"]) {
    assert.equal(decision(path), "staff");
  }
});

test("both matched routes and requested paths are protected without catching other public routes", () => {
  const www = "https://www.camboquest.site";
  assert.equal(decision("/%61dmin/login", deployment, www, "/admin/login"), "missing");
  assert.equal(decision("/admin/unknown", deployment, www, "/[...path]"), "missing");
  for (const path of ["/", "/en", "/km", "/api/automation/assistant", "/api/support", "/administrator"]) {
    assert.equal(decision(path, deployment, www), "public");
  }
});

test("local admin development is confined to loopback and still checks MFA", () => {
  for (const host of ["http://127.0.0.1:4321", "http://localhost:4321", "http://[::1]:4321"]) {
    assert.equal(decision("/admin", { dev: true }, host), "staff");
    assert.equal(decision("/admin/login", deployment, host), "missing");
  }
  assert.equal(decision("/admin", { dev: true }, "http://192.168.1.2:4321"), "missing");
});
