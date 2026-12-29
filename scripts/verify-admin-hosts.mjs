// Exercise the real production renderer locally. No live sign-in or DNS needed.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { getTransformedRoutes } from "@vercel/routing-utils";

const www = "www.camboquest.site";
const staff = "admin.camboquest.site";
const output = new URL("../.vercel/output/", import.meta.url);
for (const path of ["admin", "api/admin"]) {
  assert.equal(existsSync(new URL("static/" + path, output)), false, path + " must run through middleware");
}
const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const { routes, error } = getTransformedRoutes(config);
assert.ifError(error);
const redirect = (host, path) => routes.find(rule => rule.status && rule.has?.some(
  condition => condition.type === "host" && condition.value === host
) && new RegExp(rule.src).test(path));

process.env.VERCEL_ENV = "production";
process.env.VERCEL_PROJECT_ID = "prj_public";
delete process.env.CAMBOQUEST_ADMIN_PROJECT_ID;
const { default: app } = await import(new URL("functions/_render.func/dist/server/entry.mjs", output));
const network = [];
globalThis.fetch = async () => {
  network.push("Unexpected network request");
  throw new Error("This test runs offline");
};

async function request(host, path, method = "GET", extraHeaders = {}) {
  const origin = "https://" + host;
  const headers = { host, "x-forwarded-for": "192.0.2.1", ...extraHeaders };
  if (method === "POST") headers.origin = origin;
  const res = await app.fetch(new Request(origin + path, {
    headers, method, body: method === "POST" ? new URLSearchParams() : undefined,
  }));
  const body = await res.text();
  return { status: res.status, headers: res.headers, location: res.headers.get("location"), body };
}

async function hidden(host, path, method, headers) {
  const res = await request(host, path, method, headers);
  assert.equal(res.status, 404, host + path);
  assert.equal(res.location, null);
  assert.equal(res.headers.has("set-cookie"), false);
  assert.match(res.headers.get("cache-control") ?? "", /no-store/);
  assert.doesNotMatch(res.body, /admin\.camboquest\.site|\/api\/admin\/signin|name="password"/i);
}

for (const [path, method] of [
  ["/admin"], ["/admin/"], ["/admin/login?next=/admin"], ["/admin/places/1/preview"],
  ["/admin/users"], ["/admin/users", "POST"], ["/admin/accept-invite"], ["/admin/accept-invite", "POST"],
  ["/admin/writer"], ["/admin/2fa", "POST"], ["/admin/settings", "HEAD"],
  ["/api/admin"], ["/api/admin/search-index"], ["/api/admin/media", "POST"],
  ["/api/admin/signin", "POST"], ["/api/admin/logout", "POST"],
]) {
  await hidden(www, path, method);
  assert.equal(redirect("camboquest.vercel.app", path.split("?")[0]), undefined);
}
await hidden(staff, "/admin/login");
await hidden(www, "/admin", "GET", { "x-forwarded-host": staff });
assert.equal((await request(www, "/")).location, "/en");
assert.equal(redirect(www, "/en"), undefined);
for (const path of ["/en", "/km/plan", "/en/destinations/sample"]) {
  const rule = redirect(staff, path);
  assert.equal(path.replace(new RegExp(rule.src), rule.headers.Location), "https://" + www + path);
}

process.env.CAMBOQUEST_ADMIN_PROJECT_ID = "prj_admin";
await hidden(staff, "/admin/login");
process.env.VERCEL_PROJECT_ID = "prj_admin";
process.env.VERCEL_ENV = "preview";
await hidden(staff, "/admin/login");
process.env.VERCEL_ENV = "production";
for (const host of [www, "camboquest.site", "preview.vercel.app", "localhost", staff + ".example.com"]) {
  await hidden(host, "/admin/login");
}
assert.equal((await request(staff, "/")).location, "/admin");
assert.equal((await request(staff, "/admin")).location, "/admin/login");
assert.equal((await request(staff, "/admin/users")).location, "/admin/login");
assert.equal((await request(staff, "/admin/accept-invite")).status, 200);
const login = await request(staff, "/admin/login");
assert.equal(login.status, 200);
assert.match(login.body, /action="\/api\/admin\/signin"/);
assert.equal(login.headers.get("x-robots-tag"), "noindex");
assert.match(login.headers.get("cache-control"), /no-store/);
assert.equal((await request(staff, "/admin/2fa")).location, "/admin/login");
assert.equal((await request(staff, "/api/admin/search-index")).status, 401);
assert.equal((await request(staff, "/api/admin/signin", "POST")).location, "/admin/login?error=signin");
assert.deepEqual(network, []);
console.log("PASS production admin host isolation, public 404s, redirects and unauthenticated access");
