import assert from "node:assert/strict";
import { acceptInvitation } from "../supabase/functions/accept-staff-invitation/redeem.ts";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = process.cwd();
const capture = async (page, name) => {
  if (process.env.ADMIN_E2E_SCREENSHOTS) {
    await page.screenshot({ path: "output/" + name + ".png", fullPage: true, style: "astro-dev-toolbar { display: none !important; }" });
  }
};
const mockPort = 54329;
const appPort = 4322;
const origin = `http://127.0.0.1:${appPort}`;
const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";
const now = new Date().toISOString();
const tables = {
  site_contact: [{ email: "public@example.test" }],
  staff_invitations: [],
  admin_users: [
    { user_id: userId, display_name: "Test Super Admin", role: "super_admin", is_active: true, created_at: now, updated_at: now },
    { user_id: otherUserId, display_name: "Test Editor", role: "editor", is_active: true, created_at: now, updated_at: now },
  ],
  provinces: [{ id: 1, slug: "sample-province", name_en: "Sample Province", name_km: "ខេត្តសាកល្បង", banner_image_url: "/images/angkor-wat-header.jpg", banner_image_alt_en: "Sample province", banner_image_alt_km: "ខេត្តសាកល្បង", publication_status: "published", updated_at: now }],
  province_guides: [{ province_id: 1, overview_en: "A sample overview", overview_km: "ទិដ្ឋភាពទូទៅ", attractions_en: "A sample attraction", attractions_km: "កន្លែងទាក់ទាញ", stay_guide_en: "Places to stay", stay_guide_km: "កន្លែងស្នាក់នៅ", food_guide_en: "Local food", food_guide_km: "ម្ហូបក្នុងតំបន់", source_urls: ["https://example.com/source"] }],
  places: [{ id: 1, slug: "sample-place", name_en: "Sample Place", name_km: "កន្លែងសាកល្បង", province_id: 1, listing_type: "attraction", category: "history", publication_status: "published", views: 4, summary_en: "Sample visitor summary", summary_km: "សេចក្ដីសង្ខេប", image_url: "/images/angkor-wat-header.jpg", image_alt_en: "Sample site", image_alt_km: "ទីតាំងសាកល្បង", ticket_status: "free", lat: 13.4, lng: 103.8, source_urls: ["https://example.com/source"], updated_at: now }],
  place_guides: [],
  homepage_banners: [],
  partners: [],
  partner_campaigns: [],
  admin_audit_log: [],
};
const storageFiles = [];
const storageBytes = new Map();
const affiliateClicks = [];
let reportFixtures = [];
let nextIds = { places: 2, provinces: 2, admin_audit_log: 1, partners: 1, partner_campaigns: 1, homepage_banners: 1 };
let uploadedBytes = 0;
const json = (res, body, status = 200, headers = {}) => { res.writeHead(status, { "content-type": "application/json", ...headers }); res.end(JSON.stringify(body)); };
const readBody = async (req) => { const parts = []; for await (const part of req) parts.push(part); return Buffer.concat(parts); };
const parseFilter = (value) => {
  const i = value.indexOf(".");
  return i < 0 ? [value, "", ""] : [value.slice(0, i), value.slice(i + 1, value.indexOf(".", i + 1)), value.slice(value.indexOf(".", i + 1) + 1)];
};
const matches = (row, url) => {
  for (const [key, values] of url.searchParams) {
    if (["select", "order", "limit", "offset", "columns", "on_conflict"].includes(key)) continue;
    if (key === "or") {
      const clauses = values.slice(1, -1).split(",");
      if (!clauses.some((clause) => {
        const [field, op, value] = parseFilter(clause);
        if (op === "is" && value === "null") return row[field] == null;
        if (op === "eq") return String(row[field] ?? "") === value;
        if (op === "ilike") return String(row[field] ?? "").toLowerCase().includes(value.replaceAll("%", "").toLowerCase());
        return false;
      })) return false;
      continue;
    }
    const op = values.split(".", 1)[0], value = values.slice(op.length + 1);
    if (key === "province.slug" && op === "eq") {
      if (!tables.provinces.some(item => item.id === row.province_id && item.slug === value)) return false;
      continue;
    }
    if (op === "eq" && String(row[key] ?? "") !== value) return false;
    if (op === "lte" && row[key] > value) return false;
    if (op === "gte" && row[key] < value) return false;
    if (op === "is" && value === "null" && row[key] != null) return false;
    if (op === "not" && value === "is.null" && row[key] == null) return false;
    if (op === "not" && value.startsWith("in.(") && value.slice(4, -1).split(",").includes(row[key])) return false;
    if (op === "ilike" && !String(row[key] ?? "").toLowerCase().includes(value.replaceAll("%", "").toLowerCase())) return false;
  }
  return true;
};

const factorId = "33333333-3333-4333-8333-333333333333";
const challengeId = "44444444-4444-4444-8444-444444444444";
const mockCode = "012345";
let staffSessionLive = true;
let budgetDecision = 0;
const budgetCalls = new Set();
const mockUser = { id: userId, aud: "authenticated", role: "authenticated", email: "admin@example.test", app_metadata: { provider: "email" }, user_metadata: {}, created_at: now, factors: [] };
// Only this test server issues and accepts the fixture sessions.
const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const session = aal => ({
  access_token: [encode({ alg: "HS256", typ: "JWT" }), encode({ aal, sub: userId, exp: Math.floor(Date.now() / 1000) + 3600 }), "bW9jaw"].join("."),
  token_type: "bearer", expires_in: 3600, refresh_token: "mock-refresh-token", user: mockUser,
});
const mock = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${mockPort}`);
  if (url.pathname === "/rest/v1/rpc/staff_session_active") return json(res, staffSessionLive);
  if (url.pathname === "/rest/v1/rpc/claim_request_budget") {
    const body = JSON.parse((await readBody(req)).toString());
    assert.equal(req.headers["x-cq-budget"], "mock-traffic-key");
    assert.match(body.p_subject, /^[0-9a-f]{64}$/);
    budgetCalls.add(body.p_area);
    return json(res, budgetDecision);
  }
  if (url.pathname === "/rest/v1/rpc/staff_directory") return json(res, tables.admin_users);
  if (url.pathname === "/functions/v1/accept-staff-invitation") {
    const body = JSON.parse((await readBody(req)).toString());
    const accepted = await acceptInvitation(body, {
      lookup: async hash => tables.staff_invitations.find(i => i.token_hash === hash),
      create: async user => {
        tables.staff_invitations = tables.staff_invitations.filter(i => i.id !== user.id);
        return true;
      },
    });
    return json(res, { accepted }, accepted ? 200 : 400);
  }
  if (url.pathname === "/auth/v1/token") return json(res, session("aal1"));
  if (url.pathname === "/auth/v1/user") return json(res, mockUser);
  if (url.pathname === "/auth/v1/factors" && req.method === "POST") {
    mockUser.factors = [{ id: factorId, status: "unverified", factor_type: "totp" }];
    return json(res, { id: factorId, type: "totp", totp: { qr_code: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', secret: "MOCKONLY" } });
  }
  if (url.pathname === `/auth/v1/factors/${factorId}/challenge`) return json(res, { id: challengeId, expires_at: 2000000000 });
  if (url.pathname === `/auth/v1/factors/${factorId}/verify`) {
    const { code, challenge_id } = JSON.parse((await readBody(req)).toString());
    if (code !== mockCode || challenge_id !== challengeId) return json(res, { message: "Invalid code" }, 422);
    mockUser.factors[0].status = "verified";
    return json(res, session("aal2"));
  }
  if (url.pathname === "/auth/v1/logout") { res.writeHead(204); return res.end(); }
  if (url.pathname === "/rest/v1/rpc/record_affiliate_click") {
    const args = JSON.parse((await readBody(req)).toString());
    affiliateClicks.push(args);
    res.writeHead(204);
    return res.end();
  }
  if (url.pathname === "/rest/v1/rpc/affiliate_click_report") {
    const { p_days, p_program } = JSON.parse((await readBody(req)).toString());
    const rows = [
      ...affiliateClicks.map(item => ({ program: item.p_program, name: "Sample Place", clicks: 1, age: 0 })),
      ...reportFixtures,
    ].filter(item => !p_days || item.age < p_days);
    const rank = (category, key, records) => {
      const grouped = new Map();
      for (const row of records) grouped.set(row[key], (grouped.get(row[key]) || 0) + row.clicks);
      return [...grouped].map(([label, clicks]) => ({ category, label, clicks })).sort((a, b) => b.clicks - a.clicks);
    };
    return json(res, [
      ...rank("partner", "program", rows),
      ...rank("destination", "name", rows.filter(item => !p_program || item.program === p_program)),
    ]);
  }
  if (url.pathname === "/rest/v1/rpc/destination_credits") {
    const { p_slug } = JSON.parse((await readBody(req)).toString());
    const place = tables.places.find(item => item.slug === p_slug);
    return json(res, tables.partner_campaigns.filter(item =>
      item.place_id === place?.id && item.status === "approved" && item.show_credit &&
      (item.kind !== "affiliate" || tables.partners.find(p => p.id === item.partner_id)?.affiliate_status === "approved")
    ).map(({kind, credit_en, credit_km, affiliate_program, affiliate_action, affiliate_url}) =>
      ({kind, credit_en, credit_km, affiliate_program, affiliate_action, affiliate_url})));
  }
  if (url.pathname === "/rest/v1/rpc/record_admin_media_upload" && req.method === "POST") {
    const { p_filename } = JSON.parse((await readBody(req)).toString());
    if (!storageFiles.some(file => file.name === p_filename)) return json(res, { message: "Unknown upload" }, 403);
    tables.admin_audit_log.push({ id: nextIds.admin_audit_log++, entity_type: "media", action: "upload", created_at: new Date().toISOString() });
    res.writeHead(204); return res.end();
  }
  if (["/rest/v1/rpc/admin_save_place", "/rest/v1/rpc/admin_save_province"].includes(url.pathname) && req.method === "POST") {
    const { p_id, p_payload, p_intent, p_guide, p_save_guide } = JSON.parse((await readBody(req)).toString());
    const isPlace = url.pathname.endsWith("_place");
    const record = (isPlace ? tables.places : tables.provinces).find(item => item.id === p_id);
    if (!record) return json(res, { message: "Not found" }, 404);
    const status = ({ publish: "published", pause: "paused", draft: "draft" })[p_intent] ?? p_payload.publication_status ?? record.publication_status;
    Object.assign(record, p_payload, { publication_status: status });
    if (!isPlace || p_save_guide) {
      const guides = isPlace ? tables.place_guides : tables.province_guides;
      const key = isPlace ? "place_id" : "province_id";
      const guide = guides.find(item => item[key] === p_id);
      if (guide) Object.assign(guide, p_guide);
      else guides.push({ ...p_guide, [key]: p_id });
    }
    tables.admin_audit_log.push({
      id: nextIds.admin_audit_log++, entity_type: isPlace ? "place" : "province",
      entity_id: p_id, action: status === "published" ? "publish" : "update",
      changed_fields: Object.keys(p_payload), created_at: new Date().toISOString(),
    });
    if (isPlace) return json(res, status);
    res.writeHead(204); return res.end();
  }
  if (url.pathname === "/rest/v1/rpc/update_admin_user" && req.method === "POST") {
    const body = JSON.parse((await readBody(req)).toString() || "{}");
    const target = tables.admin_users.find((u) => u.user_id === body.p_user_id);
    if (target) { target.role = body.p_role; target.is_active = body.p_is_active; target.updated_at = new Date().toISOString(); }
    return json(res, Boolean(target));
  }
  if (url.pathname.startsWith("/storage/v1/object/list/admin-media")) return json(res, storageFiles);
  if (url.pathname.startsWith("/storage/v1/object/public/admin-media/")) {
    const image = storageBytes.get(url.pathname.split("/").at(-1));
    if (!image) return json(res, {}, 404);
    res.writeHead(200, { "content-type": "image/webp" });
    return res.end(image);
  }
  if (url.pathname.startsWith("/storage/v1/object/admin-media/") && req.method === "POST") {
    const name = decodeURIComponent(url.pathname.split("/").at(-1));
    const bytes = await readBody(req); uploadedBytes = bytes.length;
    storageBytes.set(name, bytes);
    storageFiles.push({ name, id: String(storageFiles.length + 1), created_at: new Date().toISOString(), metadata: { size: bytes.length, width: 1, height: 1 } });
    res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ Key: `admin-media/${name}` }));
  }
  if (url.pathname.startsWith("/rest/v1/")) {
    const table = url.pathname.slice("/rest/v1/".length);
    if (!tables[table]) return json(res, { message: `unknown relation ${table}` }, 404);
    const rows = tables[table];
    const matching = rows.filter((row) => matches(row, url));
    if (req.method === "GET" || req.method === "HEAD") {
      let selected = [...matching];
      const order = url.searchParams.get("order");
      if (order) { const [field, direction = "asc"] = order.split("."); selected.sort((a, b) => String(a[field] ?? "").localeCompare(String(b[field] ?? "")) * (direction === "desc" ? -1 : 1)); }
      const range = req.headers.range;
      const offset = Number(url.searchParams.get("offset") ?? (range ? range.split("=")[1]?.split("-")[0] : 0));
      const limit = Number(url.searchParams.get("limit") ?? (range ? Number(range.split("-")[1]) - offset + 1 : selected.length));
      selected = selected.slice(offset, offset + limit);
      if (table === "partner_campaigns" && url.searchParams.get("select")?.includes("partners!partner_campaigns_partner_id_fkey")) {
        selected = selected.map(row => ({ ...row, partners: tables.partners.find(p => p.id === row.partner_id), places: tables.places.find(p => p.id === row.place_id) }));
      }
      const countHeader = req.headers.prefer?.includes("count=exact") ? `items ${offset}-${Math.max(offset, offset + selected.length - 1)}/${matching.length}` : "*/*";
      if (req.method === "HEAD") { res.writeHead(200, { "content-range": countHeader }); return res.end(); }
      if (url.searchParams.get("select")?.includes("province:provinces")) selected = selected.map((row) => ({ ...row, province: tables.provinces.find((p) => p.id === row.province_id) ? { slug: tables.provinces.find((p) => p.id === row.province_id).slug, name_en: tables.provinces.find((p) => p.id === row.province_id).name_en } : null }));
      return json(res, selected, 200, { "content-range": countHeader });
    }
    if (req.method === "POST") {
      const input = JSON.parse((await readBody(req)).toString() || "{}");
      const newRows = (Array.isArray(input) ? input : [input]).map((row) => {
        if (req.headers.prefer?.includes("resolution=merge-duplicates")) {
          const conflict = url.searchParams.get("on_conflict") ?? (table === "place_guides" ? "place_id" : "province_id");
          const old = rows.find((existing) => existing[conflict] === row[conflict]);
          if (old) { Object.assign(old, row); return old; }
        }
        const added = { ...row };
        if (table === "staff_invitations") {
          added.id = crypto.randomUUID();
          added.expires_at = new Date(Date.now() + 48 * 3600000).toISOString();
        }
        if (["partners", "partner_campaigns", "homepage_banners"].includes(table)) added.updated_at = new Date().toISOString();
        if (added.id == null && nextIds[table]) added.id = nextIds[table]++;
        if (table === "admin_audit_log") { added.created_at ??= new Date().toISOString(); }
        rows.push(added); return added;
      });
      if (req.headers.prefer?.includes("return=representation")) return json(res, req.headers.accept?.includes("object+json") ? newRows[0] : newRows, 201);
      res.writeHead(201); return res.end();
    }
    if (["homepage_banners", "staff_invitations"].includes(table) && req.method === "DELETE") {
      for (const row of matching) rows.splice(rows.indexOf(row), 1);
      return json(res, matching);
    }
    if (req.method === "PATCH") {
      const update = JSON.parse((await readBody(req)).toString() || "{}");
      if (["partners", "partner_campaigns", "homepage_banners"].includes(table)) update.updated_at = new Date().toISOString();
      matching.forEach((row) => Object.assign(row, update));
      if (req.headers.prefer?.includes("return=representation")) return json(res, matching);
      res.writeHead(204); return res.end();
    }
  }
  return json(res, { message: `unhandled mock request: ${req.method} ${url.pathname}` }, 404);
});

const browserPath = process.env.ADMIN_E2E_BROWSER ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
let app;
let browser;
let appLogs = "";
const failures = [];
const record = (name, fn) => async () => { try { await fn(); console.log(`PASS ${name}`); } catch (error) { failures.push({ name, error }); console.error(`FAIL ${name}: ${error.message}`); } };
const waitForServer = async (url, processRef, label) => {
  // Vite may need to optimize dependencies before the first request after an install.
  for (let i = 0; i < 200; i++) {
    if (processRef.exitCode !== null) throw new Error(`${label} exited with code ${processRef.exitCode}`);
    try { const response = await fetch(url, { redirect: "manual" }); if (response.status) return; } catch {}
    await delay(500);
  }
  throw new Error(`${label} did not start at ${url}`);
};

async function checkTwoStepLogin() {
  const jar = new Map();
  async function request(path, form, from = origin) {
    const headers = { cookie: [...jar].map(([name, value]) => name + "=" + value).join("; ") };
    if (form) headers.origin = from;
    const response = await fetch(origin + path, {
      headers, method: form ? "POST" : "GET", body: form ? new URLSearchParams(form) : undefined, redirect: "manual",
    });
    for (const line of response.headers.getSetCookie()) {
      const pair = line.split(";")[0];
      const i = pair.indexOf("=");
      if (pair.slice(i + 1)) jar.set(pair.slice(0, i), pair.slice(i + 1));
      else jar.delete(pair.slice(0, i));
    }
    return { status: response.status, location: response.headers.get("location"), cache: response.headers.get("cache-control"), html: await response.text() };
  }
  const login = () => request("/api/admin/signin", { email: mockUser.email, password: "test-password" });
  const verify = { action: "verify", factor: factorId, code: mockCode };
  assert.equal((await request("/admin/writer")).location, "/admin/login");
  assert.equal((await request("/api/admin/search-index")).status, 401);
  assert.equal((await request("/admin/2fa")).location, "/admin/login");
  assert.equal((await login()).location, "/admin/2fa");
  assert.equal((await request("/admin")).location, "/admin/login");
  assert.equal((await request("/admin/login")).location, "/admin/2fa");
  assert.equal((await request("/api/admin/media", {})).location, "/admin/login");
  const invite = { action: "invite", display_name: "New Editor", email: "team@example.org", role: "editor" };
  assert.equal((await request("/admin/users", invite)).location, "/admin/login");
  assert.equal((await request("/admin/accept-invite", {}, "https://other.example")).status, 403);
  assert.equal((await request("/api/admin/search-index")).status, 401);
  assert.equal((await request("/admin/2fa", { action: "enroll" }, "https://other.example")).status, 403);
  assert.match((await request("/admin/2fa")).html, /Set up authenticator/);
  assert.equal(mockUser.factors.length, 0);
  const setup = await request("/admin/2fa", { action: "enroll" });
  assert.match(setup.cache, /no-store/);
  assert.match(setup.html, /data:image\/svg\+xml;base64,/);
  assert.equal((await request("/admin/2fa", { ...verify, factor: otherUserId })).location, "/admin/2fa");
  const retry = await request("/admin/2fa", { ...verify, code: "000000" });
  assert.match(retry.html, /role="alert"/);
  assert.doesNotMatch(retry.html, /MOCKONLY/);
  assert.equal((await request("/admin/settings")).location, "/admin/login");
  assert.equal((await request("/admin/2fa", verify)).location, "/admin");
  assert.equal((await request("/admin/settings")).status, 200);
  assert.equal((await request("/api/admin/search-index")).status, 200);
  assert.ok(budgetCalls.has("signin") && budgetCalls.has("verify"));
  staffSessionLive = false;
  assert.equal((await request("/admin/settings")).location, "/admin/login");
  assert.equal((await request("/api/admin/search-index")).status, 401);
  staffSessionLive = true;
  console.log("PASS staff access requires a live verified session on every request");
  jar.clear();
  assert.equal((await login()).location, "/admin/2fa");
  assert.equal((await request("/admin/settings")).location, "/admin/login");
  const prompt = await request("/admin/2fa");
  assert.match(prompt.html, /one-time-code/);
  assert.doesNotMatch(prompt.html, /Set up authenticator|MOCKONLY/);
  assert.equal((await request("/admin/2fa", { action: "enroll" })).status, 403);
  assert.equal((await request("/admin/2fa", verify)).location, "/admin");
  assert.equal((await request("/admin")).status, 200);
  assert.equal((await request("/admin/users", invite, "https://other.example")).status, 403);
  for (const role of ["admin", "editor"]) {
    tables.admin_users[0].role = role;
    assert.equal((await request("/admin/users", invite)).location, "/admin");
  }
  tables.admin_users[0].role = "super_admin";
  await request("/admin/users", { ...invite, role: "super_admin" });
  assert.equal(tables.staff_invitations.length, 0);
  const draft = await request("/admin/users", invite);
  assert.match(draft.cache, /no-store/);
  assert.match(draft.html, /mailto:team@example.org/);
  const token = draft.html.match(/accept-invite#([a-f0-9]{64})/)[1];
  assert.equal(tables.staff_invitations.length, 1);
  assert.doesNotMatch((await request("/admin/users")).html, new RegExp(token));
  assert.equal((await request("/api/admin/logout", {})).location, "/admin/login");
  const redeem = { token, email: invite.email, password: "Test password 123", confirm: "Test password 123" };
  assert.equal((await request("/admin/accept-invite", redeem)).location, "/admin/2fa");
  assert.equal((await request("/admin/users")).location, "/admin/login");
  assert.match((await request("/admin/accept-invite", redeem)).html, /Could not activate/);
  assert.equal(tables.staff_invitations.length, 0);
  console.log("PASS staff invitation owner checks, email draft, one use, MFA and replay denial");
  assert.equal((await request("/admin")).location, "/admin/login");
  console.log("PASS two-step setup, access restrictions, retries, repeat sign-in and logout");
  budgetDecision = 17;
  assert.equal((await login()).status, 429);
  console.log("PASS shared budget throttles sign-in before the auth provider");
}

async function verifyInBrowser(page) {
  await page.waitForURL(`${origin}/admin/2fa`);
  await page.getByLabel("6-digit code").fill(mockCode);
  await page.getByRole("button", { name: "Verify and continue" }).click();
}

async function runTests() {
  await new Promise((resolve, reject) => mock.listen(mockPort, "127.0.0.1", (error) => error ? reject(error) : resolve()));
  app = spawn(process.execPath, ["node_modules/astro/bin/astro.mjs", "dev", "--ignore-lock", "--host", "127.0.0.1", "--port", String(appPort), "--strictPort"], {
    cwd: root,
    env: {
      ...process.env, RESEND_API_KEY: "", STAFF_INVITE_FROM: "", PUBLIC_SUPABASE_URL: `http://127.0.0.1:${mockPort}`,
      CQ_BUDGET_KEY: "mock-traffic-key", VERCEL_ENV: "development",
      PUBLIC_SUPABASE_PUBLISHABLE_KEY: "mock-publishable-key", PUBLIC_BRANDFETCH_CLIENT_ID: "mock-logo-client",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  app.stdout.on("data", (chunk) => { appLogs += chunk.toString(); });
  app.stderr.on("data", (chunk) => { appLogs += chunk.toString(); });
  await waitForServer(`${origin}/admin/login`, app, "Astro test server");
  if (process.argv.includes("--auth-only")) return checkTwoStepLogin();
  mockUser.factors = [{ id: factorId, status: "verified", factor_type: "totp" }];
  browser = await chromium.launch({ executablePath: browserPath, headless: true, args: ["--no-sandbox"] });

  await record("login and dashboard", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${origin}/admin/login`);
    assert.equal(await page.locator('head meta[name="robots"]').getAttribute("content"), "noindex");
    const primary = page.locator(".btn-primary");
    assert.equal(await primary.evaluate(node => getComputedStyle(node).backgroundColor), "rgb(199, 0, 11)");
    await capture(page, "admin-login");
    await primary.hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".btn-primary")).backgroundColor === "rgb(133, 15, 18)");
    await page.getByLabel("Email").fill("admin@example.test");
    await page.getByLabel("Password").fill("test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await verifyInBrowser(page);
    await page.waitForURL(`${origin}/admin`);
    assert.equal(await page.locator('head meta[name="robots"]').getAttribute("content"), "noindex");
    await assertNoHorizontalOverflow(page, "desktop dashboard");
    assert.equal(await page.locator(".btn-primary").evaluate(node => getComputedStyle(node).backgroundColor), "rgb(199, 0, 11)");
    assert.match(await page.locator("body").innerText(), /Dashboard/);
    await page.close();
  })();

  // Login once for the rest of the route/action tests.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  // Exercise both successful and missing images without sending test traffic to Brandfetch.
  await context.route("https://cdn.brandfetch.io/**", route => {
    const url = new URL(route.request().url());
    if (url.search !== "?c=mock-logo-client" || route.request().headers().referer !== origin + "/") return route.abort();
    if (route.request().frame().url().includes("/booking/") && url.pathname.includes("/agoda.com/")) return route.fulfill({ status: 404 });
    return route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="19" fill="navy"/></svg>',
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(`${origin}/admin/login`);
  await page.getByLabel("Email").fill("admin@example.test");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await verifyInBrowser(page);
  await page.waitForURL(`${origin}/admin`);

  await record("listing photo filter and previews distinguish bundled photos, uploads and missing photos", async () => {
    const initial = tables.places.length;
    tables.places.push(
      { ...tables.places[0], id: 91, slug: "angkor-wat", name_en: "Bundled photo", image_url: null },
      { ...tables.places[0], id: 92, slug: "no-photo", name_en: "Needs a photo", image_url: null },
    );
    try {
      await page.goto(`${origin}/admin/places`);
      await page.getByRole("link", { name: "No listing photo" }).click();
      await page.waitForURL(`${origin}/admin/places?attention=no-photo`);
      assert.equal(await page.locator("tbody tr").count(), 1);
      assert.match(await page.locator("tbody").innerText(), /Needs a photo/);
      await page.goto(`${origin}/admin/places/91/preview`);
      assert.equal(await page.locator(".admin-preview img").getAttribute("data-photo"), "/images/travel/angkor-wat.webp");
      await page.goto(`${origin}/admin/places/92/preview`);
      assert.match(await page.locator(".admin-preview").innerText(), /Needs a photo/);
      assert.equal(await page.locator(".admin-preview img").count(), 0);
    } finally {
      tables.places.length = initial;
    }
  })();

  await record("dashboard shortcuts and place search in both languages", async () => {
    await page.goto(origin + "/admin");
    await page.getByRole("heading", { name: "Angkor Wat", exact: true }).waitFor();
    await page.getByRole("link", { name: "Add event banner" }).click();
    await page.waitForURL(origin + "/admin/banners/new");
    await page.goto(origin + "/admin");
    await page.getByRole("link", { name: "Upload an image" }).click();
    await page.waitForURL(origin + "/admin/media#media-upload");
    await page.locator("#media-upload").waitFor();
    for (const name of ["Sample Place", "កន្លែងសាកល្បង"]) {
      await page.goto(origin + "/admin");
      const finder = page.getByRole("searchbox", { name: "Find a place" });
      await finder.fill(name);
      await finder.press("Enter");
      await page.waitForURL(url => url.pathname === "/admin/places" && url.searchParams.get("q") === name);
      await page.getByRole("link", { name: "Edit Sample Place" }).waitFor();
    }
  })();

  await record("sidebar sections start open and remember collapsed groups", async () => {
    await page.goto(`${origin}/admin`);
    const contentGroup = page.locator(".admin-nav-group").first();
    const summary = contentGroup.locator("summary");
    assert.equal(await contentGroup.evaluate((node) => node.open), true);
    await summary.click();
    assert.equal(await contentGroup.evaluate((node) => node.open), false, "content navigation dropdown should collapse");
    await page.reload();
    assert.equal(await contentGroup.evaluate(node => node.open), false);
    await summary.click();
    assert.equal(await contentGroup.evaluate((node) => node.open), true, "content navigation dropdown should open");
    await page.getByRole("link", { name: "Places", exact: true }).first().click();
    await page.waitForURL(/\/admin\/places/);
  })();

  await record("partner and campaign workflow, both languages, desktop and mobile", async () => {
    await page.goto(`${origin}/admin/partners`);
    await page.locator("img[data-partner-logo].loaded").nth(4).waitFor();
    await page.getByRole("link", { name: "Add organization" }).click();
    await page.getByLabel("Organization name").fill("Private organization");
    await page.getByLabel("Contact email").fill("contact@example.test");
    await page.getByLabel("Private notes").fill("Private notes");
    await page.getByRole("button", { name: "Save organization" }).click();
    await page.waitForURL(/partners\/1\?saved=1/);
    await page.getByLabel("Contact name").fill("Private contact");
    await page.getByRole("button", { name: "Save organization" }).click();
    await page.waitForLoadState("domcontentloaded");
    assert.equal(tables.partners[0].contact_name, "Private contact");
    await page.getByRole("link", { name: "Add campaign" }).click();
    await page.getByRole("heading", { name: "Add campaign" }).waitFor();
    await capture(page, "admin-campaign");
    await page.getByLabel("Internal campaign title").fill("Private campaign");
    await page.getByLabel("Type", { exact: true }).selectOption("sponsorship");
    assert.equal(await page.getByLabel("Status").inputValue(), "draft");
    assert.equal(await page.getByRole("checkbox").isChecked(), false);
    await page.getByRole("button", { name: "Save campaign" }).click();
    await page.waitForURL(/campaigns\/1\?saved=1/);
    await page.getByLabel("Status").selectOption("approved");
    await page.getByLabel("Start date").fill("2026-01-01");
    await page.getByLabel("End date").fill("2030-12-31");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save campaign" }).click();
    assert.match(await page.getByRole("alert").innerText(), /both public names/);
    assert.equal(tables.partner_campaigns[0].status, "draft");
    await page.getByLabel("Destination", { exact: true }).selectOption("1");
    await page.getByLabel("Public name (English)").fill("Public brand");
    await page.getByLabel("Public name (Khmer)").fill("ម៉ាក");
    await page.getByRole("heading", { name: "Credit preview" }).waitFor();
    assert.equal(await page.locator("#credit-preview [lang=en]").innerText(), "Sponsored by Public brand");
    await page.getByRole("button", { name: "Save campaign" }).click();
    await page.getByText("Campaign saved.", { exact: true }).waitFor();
    assert.equal(tables.partner_campaigns[0].status, "approved");
    await assertNoHorizontalOverflow(page, "campaign editor");
    await page.goto(`${origin}/admin/campaigns?partner=1`);
    assert.equal(await page.getByRole("link", { name: "View English guide for Sample Place" }).getAttribute("href"), "/en/destinations/sample-place");
    assert.equal(await page.getByRole("link", { name: "View Khmer guide for Sample Place" }).getAttribute("href"), "/km/destinations/sample-place");
    tables.places[0].publication_status = "draft";
    await page.reload();
    assert.equal(await page.locator('td[data-label="Guide"] a').count(), 0);
    await page.getByText("Not published", { exact: true }).waitFor();
    tables.places[0].publication_status = "published";
    await assertNoHorizontalOverflow(page, "campaign list");
    for (const [lang, expected] of [["en", "Sponsored by Public brand"], ["km", "ឧបត្ថម្ភដោយ ម៉ាក"]]) {
      await page.goto(`${origin}/${lang}/destinations/sample-place`);
      assert.equal(await page.locator(".partner-credit").innerText(), expected);
      assert.doesNotMatch(await page.content(), /Private organization|Private campaign|Private contact|contact@example.test|Private notes/);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ["partners", "partners/1", "campaigns", "campaigns/1"]) {
      await page.goto(`${origin}/admin/${route}`);
      await assertNoHorizontalOverflow(page, route);
      if (route === "campaigns/1") await capture(page, "admin-campaign-mobile");
    }
    await page.getByLabel("Status").selectOption("paused");
    await page.getByRole("button", { name: "Save campaign" }).click();
    await page.getByText("Campaign saved.", { exact: true }).waitFor();
    await page.goto(`${origin}/en/destinations/sample-place`);
    assert.equal(await page.locator(".partner-credit").count(), 0);
    await page.goto(`${origin}/admin/partners/1`);
    tables.partners[0].updated_at = new Date().toISOString();
    await page.getByLabel("Contact name").fill("Stale update");
    await page.getByRole("button", { name: "Save organization" }).click();
    assert.match(await page.getByRole("alert").innerText(), /Another administrator/);
    assert.equal(tables.partners[0].contact_name, "Private contact");
    await page.setViewportSize({ width: 1440, height: 900 });
  })();

  await record("affiliate application, private draft, bilingual booking links and program pause", async () => {
    await page.goto(origin + "/admin/partners");
    await capture(page, "affiliate-programs");
    await page.getByRole("link", { name: /Klook/ }).click();
    assert.equal(await page.getByLabel("Organization name").inputValue(), "Klook");
    const stage = page.getByLabel("Application stage");
    const savePartner = page.getByRole("button", { name: "Save organization" });
    const saveCampaign = page.getByRole("button", { name: "Save campaign" });
    await stage.selectOption("applied");
    await page.getByLabel("Private notes").fill("Internal network ID");
    await savePartner.click();
    await page.waitForURL(/partners\/2\?saved=1/);
    await page.getByRole("link", { name: "Add campaign" }).click();
    await page.waitForLoadState("domcontentloaded");
    await page.locator('#booking-preview [lang="en"] span:not(:empty)').waitFor();
    assert.equal(await page.locator("#kind").inputValue(), "affiliate");
    assert.equal(await page.locator("#start").evaluate(input => input.required), false);
    assert.match(await page.locator(".alert-info").innerText(), /Campaign dates control when the link appears/);
    await page.locator('input[name="show_credit"]').check();
    assert.equal(await page.locator("#start").evaluate(input => input.required), true);
    await page.locator('input[name="show_credit"]').uncheck();
    assert.equal(await page.locator("#start").evaluate(input => input.required), false);
    await page.locator("#kind").selectOption("sponsorship");
    assert.equal(await page.locator("#booking-url").isDisabled(), true);
    assert.equal(await page.locator("#credit_en").isVisible(), true);
    await page.locator("#kind").selectOption("affiliate");
    assert.equal(await page.locator("#credit_en").isDisabled(), true);
    await page.getByLabel("Internal campaign title").fill("Internal tour offer");
    await page.getByLabel("Published destination / hotel guide").selectOption("1");
    assert.equal(await page.getByRole("link", { name: "Preview English guide", exact: true }).getAttribute("href"), "/en/destinations/sample-place");
    assert.equal(await page.getByRole("link", { name: "Preview Khmer guide", exact: true }).getAttribute("href"), "/km/destinations/sample-place");
    await page.getByLabel("Booking option").selectOption("tour");
    await saveCampaign.click();
    await page.waitForURL(/campaigns\/2\?saved=1/);
    await page.getByLabel("Status").selectOption("approved");
    assert.equal(await page.locator("#start").evaluate(input => input.required), true);
    await page.getByLabel("Show link from").fill("2026-01-01");
    await page.getByLabel("Show link through").fill("2030-12-31");
    await page.getByRole("checkbox").check();
    const url = "https://www.klook.com/activity/123?aid=456&sub=a%2Bb";
    await page.getByLabel("Klook affiliate link").fill(url);
    await saveCampaign.click();
    assert.match(await page.getByRole("alert").innerText(), /application is approved/);
    assert.equal(tables.partner_campaigns[1].status, "draft");
    await page.goto(origin + "/admin/partners/2");
    await stage.selectOption("approved");
    await savePartner.click();
    await page.waitForURL(/partners\/2\?saved=1/);
    await page.goto(origin + "/admin/campaigns/2");
    await page.getByLabel("Status").selectOption("approved");
    await page.getByLabel("Show link from").fill("2026-01-01");
    await page.getByLabel("Show link through").fill("2030-12-31");
    await page.getByRole("checkbox").check();
    await page.getByLabel("Klook affiliate link").fill(url);
    await saveCampaign.click();
    await page.waitForURL(/campaigns\/2\?saved=1/);
    await capture(page, "affiliate-campaign");
    for (const [lang, label, disclosure] of [["en", "Explore tours on Klook", "commission"], ["km", "ស្វែងរកដំណើរកម្សាន្តតាម Klook", "កម្រៃជើងសារ"]]) {
      if (lang === "km") await page.setViewportSize({ width: 360, height: 800 });
      const response = await page.goto(origin + "/" + lang + "/destinations/sample-place");
      assert.match(response.headers()["cache-control"], /no-store/);
      const link = page.locator('a[data-affiliate="klook.com"]');
      assert.equal(await link.getAttribute("href"), url);
      assert.equal(await link.getAttribute("rel"), "sponsored nofollow noopener noreferrer");
      assert.equal(await link.locator("span:first-of-type").innerText(), label);
      await link.locator("img[data-partner-logo].loaded").waitFor();
      assert.ok((await page.locator(".booking-links").innerText()).includes(disclosure));
      assert.equal(await page.locator(".partner-credit").count(), 0);
      assert.doesNotMatch(await page.content(), /Internal network ID|Internal tour offer/);
      await assertNoHorizontalOverflow(page, "affiliate " + lang);
      await capture(page, "affiliate-guide-" + lang);
    }
    await page.goto(origin + "/admin/campaigns/2");
    await assertNoHorizontalOverflow(page, "affiliate form");
  })();

  await record("trusted affiliate clicks, direct navigation and private report filters", async () => {
    const api = origin + "/api/affiliate-click";
    const form = { place: "sample-place", program: "klook.com" };
    const submit = (fields, source = origin) => context.request.post(api, { headers: { origin: source }, form: fields });
    assert.equal((await submit(form, "https://unrelated.test")).status(), 403);
    assert.equal((await submit({ ...form, program: "unknown.test" })).status(), 400);
    assert.equal((await submit({ ...form, place: "ta-moan-thom" })).status(), 400);
    assert.equal((await submit({ ...form, clicks: "999" })).status(), 400);
    assert.equal((await submit({ ...form, place: "a".repeat(600) })).status(), 413);
    await page.goto(origin + "/admin/affiliate-clicks");
    await page.getByText("No clicks in this period").waitFor();
    assert.equal(affiliateClicks.length, 0);

    // Local interception keeps test traffic off partner websites.
    await context.route("https://www.klook.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>Local partner</p>" }));
    const guide = origin + "/km/destinations/sample-place";
    await page.goto(guide);
    const link = page.locator("a[data-affiliate]");
    const target = await link.getAttribute("href");
    await link.hover();
    await link.dispatchEvent("auxclick", { button: 1 });
    const request = page.waitForRequest(api);
    await link.click();
    await page.waitForURL(target);
    const tracked = await request;
    assert.equal(tracked.headers().cookie, undefined);
    assert.deepEqual(Object.fromEntries(new URLSearchParams(tracked.postData())), form);
    for (let i = 0; i < 40 && !affiliateClicks.length; i++) await delay(50);
    assert.deepEqual(affiliateClicks, [{ p_slug: "sample-place", p_program: "klook.com" }]);

    // Blocking analytics must never prevent the visitor from following the original URL.
    await page.route(api, route => route.abort(), { times: 1 });
    await page.goto(origin + "/en/destinations/sample-place");
    await link.press("Enter");
    await page.waitForURL(target);
    assert.equal(affiliateClicks.length, 1);
    await context.unroute("https://www.klook.com/**");
    await page.goto(origin + "/admin/partners");
    await page.getByRole("link", { name: "View clicks" }).click();
    assert.equal(await page.locator("[data-total]").innerText(), "1");
    assert.ok((await page.locator("#destinations").innerText()).includes("Sample Place"));
    reportFixtures = [
      { program: "agoda.com", name: "Siem Reap", clicks: 47, age: 4 },
      { program: "klook.com", name: "Angkor Wat", clicks: 39, age: 10 },
      { program: "booking.com", name: "Koh Rong", clicks: 28, age: 15 },
      { program: "klook.com", name: "Kampot", clicks: 17, age: 9 },
      { program: "trip.com", name: "Phnom Penh", clicks: 11, age: 8 },
      { program: "viator.com", name: "Siem Reap", clicks: 6, age: 5 },
    ];
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload();
    assert.equal(await page.locator("[data-total]").innerText(), "149");
    assert.equal(await page.locator("#partners li a").first().innerText(), "Klook");
    assert.equal(await page.locator("#destinations li span").first().innerText(), "Siem Reap");
    await capture(page, "affiliate-clicks-desktop");
    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, "affiliate clicks");
    await capture(page, "affiliate-clicks-mobile");
    await page.locator("#partners").getByText("Klook").click();
    await page.locator("#destinations").getByText("All partners").waitFor();
    assert.equal(await page.locator("#destinations li span").first().innerText(), "Angkor Wat");
    await page.getByRole("link", { name: "7 days", exact: true }).click();
    assert.equal(await page.locator("[data-total]").innerText(), "54");
    assert.equal(await page.locator("#destinations li span").innerText(), "Sample Place");
    await page.getByRole("link", { name: "All partners", exact: true }).click();
    assert.equal(await page.locator("#destinations li span").first().innerText(), "Siem Reap");
    await page.getByRole("link", { name: "Today", exact: true }).click();
    assert.equal(await page.locator("[data-total]").innerText(), "1");
    reportFixtures = [];
  })();

  await record("program pause hides booking links and preserves click reports", async () => {
    const stage = page.getByLabel("Application stage");
    const savePartner = page.getByRole("button", { name: "Save organization" });
    await page.goto(origin + "/admin/partners");
    await assertNoHorizontalOverflow(page, "program list");
    await page.getByRole("link", { name: /Klook Approved/ }).click();
    await stage.selectOption("paused");
    await savePartner.click();
    await page.waitForURL(/partners\/2\?saved=1/);
    await page.goto(origin + "/admin/campaigns?partner=2");
    await page.getByText("Program on hold", { exact: true }).waitFor();
    await page.goto(origin + "/en/destinations/sample-place");
    assert.equal(await page.locator(".booking-links").count(), 0);
    await page.goto(origin + "/admin/affiliate-clicks?days=1");
    assert.equal(await page.locator("[data-total]").innerText(), "1");
    await page.setViewportSize({ width: 1440, height: 900 });
  })();

  await record("stay guides, optional dates, partner choices and private booking handoff", async () => {
    const sample = tables.places[0];
    const original = sample.listing_type;
    const initialPartners = tables.partners.length;
    const initialCampaigns = tables.partner_campaigns.length;
    const url = "https://www.booking.com/hotel/kh/example.html?aid=123&label=test%2Bcase#rooms";
    const other = "https://www.agoda.com/example?cid=112&tag=abc%2Bdef";
    const entry = { id: 42, affiliate_status: "approved" };
    const offer = { partner_id: entry.id, kind: "affiliate", show_credit: true, status: "approved",
      place_id: sample.id, affiliate_program: "booking.com", affiliate_action: "stay", affiliate_url: url };
    const guide = origin + "/en/destinations/sample-place";
    const chooser = origin + "/en/booking/sample-place";
    const link = page.locator('a[data-affiliate="booking.com"]');
    const fields = page.locator(".stay-dates");
    const checkin = fields.locator("[data-checkin]");
    const checkout = fields.locator("[data-checkout]");
    sample.listing_type = "accommodation";
    await context.route("https://www.booking.com/**", route => route.fulfill({ body: "Local booking test" }));
    try {
      await page.goto(origin + "/en/explore?type=accommodation");
      const search = page.locator(".stay-search");
      assert.equal(await checkin.count(), 0);
      await search.locator('[name="q"]').fill("Sample Province");
      await search.getByRole("button", { name: "Find stays" }).click();
      await page.waitForURL(/q=Sample\+Province/);
      await page.locator(".destination-tile .tile-photo").first().click();
      await page.waitForURL(guide);
      assert.equal(await page.locator(".hotel-action, .copy-enquiry, .stay-dates").count(), 0);
      await page.goto(chooser);
      assert.equal(page.url(), guide);

      tables.partners.push(entry);
      tables.partner_campaigns.push(offer, { ...offer, affiliate_url: url + "-duplicate" });
      await page.goto(chooser);
      assert.equal(page.url(), guide);
      assert.equal(await link.count(), 1);
      assert.equal(await link.getAttribute("href"), url);
      assert.equal(await link.getAttribute("rel"), "sponsored nofollow noopener noreferrer");
      assert.equal(await checkin.isVisible(), false);
      await fields.locator("summary").click();
      await checkin.fill("2031-02-10");
      await checkout.fill("2031-02-13");
      await fields.locator("[data-adults]").selectOption("4");
      await fields.locator("[data-rooms]").selectOption("2");
      assert.match(await fields.locator("[data-status]").innerText(), /3 nights/);
      const expected = url.replace("#rooms", "&checkin=2031-02-10&checkout=2031-02-13&group_adults=4&no_rooms=2#rooms");
      assert.equal(await link.getAttribute("href"), expected);
      assert.doesNotMatch(page.url(), /2031|adults|rooms/);

      tables.partners.push({ id: 43, affiliate_status: "approved" });
      tables.partner_campaigns.push({ ...offer, partner_id: 43, affiliate_program: "agoda.com", affiliate_url: other });
      const before = affiliateClicks.length;
      await page.goto(guide);
      assert.equal(await link.count(), 0);
      await page.getByRole("link", { name: "Check availability" }).click();
      await page.waitForURL(chooser);
      assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex,follow");
      assert.equal(await page.locator("main h1").innerText(), "Booking options");
      assert.equal(await page.locator(".partner-list li").count(), 2);
      await link.locator("img[data-partner-logo].loaded").waitFor();
      const fallback = page.locator('a[data-affiliate="agoda.com"]');
      await fallback.locator("img").waitFor({ state: "detached" });
      assert.equal(await fallback.locator("strong").innerText(), "Agoda");
      assert.equal(await fallback.locator("strong span").evaluate(node => getComputedStyle(node).opacity), "1");
      assert.equal(await page.locator('a[data-affiliate="agoda.com"]').getAttribute("href"), other);
      assert.equal(await link.getAttribute("href"), expected);
      assert.equal(await checkin.isVisible(), false);
      await capture(page, "booking-handoff");

      await page.setViewportSize({width: 360, height: 820});
      await page.goto(origin + "/km/destinations/sample-place");
      await assertNoHorizontalOverflow(page, "Khmer guide");
      if (await page.locator("#cookie-reject").isVisible()) await page.locator("#cookie-reject").click();
      await page.locator(".hotel-action a").click();
      await page.waitForURL(origin + "/km/booking/sample-place");
      await link.locator("img[data-partner-logo].loaded").waitFor();
      await assertNoHorizontalOverflow(page, "Khmer booking options");
      assert.equal(await link.getAttribute("href"), expected);
      await fields.locator("summary").click();
      await fields.locator("[data-adults]").selectOption("1");
      assert.equal(await fields.locator("[data-rooms]").inputValue(), "1");
      await fields.locator("[data-reset]").click();
      assert.equal(await link.getAttribute("href"), url);
      await checkin.fill("2031-02-10");
      await fields.locator("summary").click();
      await link.click();
      assert.equal(page.url(), origin + "/km/booking/sample-place");
      assert.equal(await checkout.evaluate(input => input.validity.valueMissing), true);
      assert.equal(affiliateClicks.length, before);

      entry.affiliate_status = "paused";
      await page.goto(chooser);
      assert.equal(page.url(), guide);
      assert.equal(await fields.count(), 0);
      assert.equal(await page.locator('a[data-affiliate="agoda.com"]').getAttribute("href"), other);
      entry.affiliate_status = "approved";
      tables.partners.at(-1).affiliate_status = "paused";
      await page.goto(guide);
      await fields.locator("summary").click();
      await checkin.fill("2031-02-10");
      await checkout.fill("2031-02-13");
      const tracked = page.waitForRequest(origin + "/api/affiliate-click");
      await link.click();
      await page.waitForURL(/booking\.com\/hotel\/kh\/example/);
      assert.deepEqual(Object.fromEntries(new URLSearchParams((await tracked).postData())),
        { program: "booking.com", place: "sample-place" });
    } finally {
      await context.unroute("https://www.booking.com/**");
      tables.partner_campaigns.length = initialCampaigns;
      tables.partners.length = initialPartners;
      sample.listing_type = original;
      await page.setViewportSize({ width: 1440, height: 900 });
    }
  })();

  await record("editors cannot access partner screens or make changes", async () => {
    const owner = tables.admin_users[0];
    owner.role = "editor";
    try {
      await page.goto(`${origin}/admin`);
      assert.equal(await page.locator('a[href="/admin/partners"]').count(), 0);
      assert.equal(await page.locator('a[href="/admin/banners"]').count(), 0);
      assert.equal(await page.locator('a[href="/admin/banners/new"]').count(), 0);
      assert.equal(await page.locator('a[href="/admin/users"]').count(), 0);
      await page.getByRole("link", { name: "Review place drafts" }).waitFor();
      assert.equal((await page.goto(origin + "/admin/banners")).status(), 403);
      assert.equal((await context.request.post(origin + "/admin/banners/new", { headers: { origin }, form: { title_en: "Forbidden" } })).status(), 403);
      assert.equal(await page.locator('a[href="/admin/affiliate-clicks"]').count(), 0);
      assert.equal((await page.goto(origin + "/admin/affiliate-clicks")).status(), 403);
      assert.equal((await page.goto(`${origin}/admin/partners`)).status(), 403);
      const result = await context.request.post(`${origin}/admin/partners/new`, { headers: { origin }, form: { name: "Forbidden" } });
      assert.equal(result.status(), 403);
      assert.ok(!tables.partners.some(item => item.name === "Forbidden"));
    } finally {
      owner.role = "super_admin";
      await page.setViewportSize({ width: 1440, height: 900 });
    }
  })();

  await record("places search and status filters", async () => {
    await page.goto(`${origin}/admin/places`);
    await page.getByLabel("Search", { exact: true }).fill("sample-place");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.waitForURL(/q=sample-place/);
    assert.match(await page.locator("tbody").innerText(), /Sample Place/);
    await page.getByRole("link", { name: "Drafts", exact: true }).click();
    await page.waitForURL(/status=draft/);
    assert.match(await page.locator("body").innerText(), /No places match/);
  })();

  let createdPlaceId = 0;
  await record("create place draft and auto slug", async () => {
    await page.goto(`${origin}/admin/places/new`);
    await page.getByLabel("Name (English)").fill("Automation Place");
    await page.getByLabel("Name (Khmer)").fill("កន្លែងស្វ័យប្រវត្តិ");
    assert.equal(await page.getByLabel("Slug").inputValue(), "automation-place");
    await page.getByLabel("Province").selectOption("1");
    await page.getByRole("button", { name: "Create draft" }).click();
    await page.waitForURL(/\/admin\/places\/\d+\?created=1/);
    createdPlaceId = Number(new URL(page.url()).pathname.split("/").at(-1));
    assert.ok(tables.places.some((place) => place.id === createdPlaceId && place.publication_status === "draft"));
    await page.goto(`${origin}/admin/places/new`);
    await page.getByLabel("Name (English)").fill("Retained Place");
    await page.getByLabel("Name (Khmer)").fill("ទីតាំងដែលរក្សាទុក");
    await page.getByLabel("Province").selectOption("1");
    await page.locator(".admin-optional-fields summary").click();
    await page.getByLabel("Summary (English)").fill("Keep this summary after validation.");
    await page.getByLabel("Content sources").fill("not-a-url");
    await page.getByRole("button", { name: "Create draft" }).click();
    await page.waitForURL(/\/admin\/places\/new\?error=/);
    assert.equal(await page.getByLabel("Name (English)").inputValue(), "Retained Place");
    assert.equal(await page.getByLabel("Summary (English)").inputValue(), "Keep this summary after validation.");
    assert.equal(await page.locator(".admin-optional-fields").getAttribute("open"), "");
  })();

  await record("edit, publish validation, publish, pause, save draft", async () => {
    await page.goto(`${origin}/admin/places/${createdPlaceId}`);
    await page.getByRole("button", { name: "Publish", exact: true }).last().click();
    assert.match(await page.getByRole("alert").first().innerText(), /Complete these items before publishing/);
    assert.equal(tables.places.find((place) => place.id === createdPlaceId).publication_status, "draft", "incomplete content should remain a draft");
    await page.getByLabel("Summary (English)").fill("A useful test summary.");
    await page.getByLabel("Summary (Khmer)").fill("សេចក្ដីសង្ខេបសម្រាប់តេស្ត");
    await page.getByLabel("Image", { exact: true }).fill("/images/angkor-wat-header.jpg");
    await page.getByLabel("Image alt text (English)").fill("Automation image");
    await page.getByLabel("Image alt text (Khmer)").fill("រូបភាពសាកល្បង");
    await page.getByLabel("Content sources").fill("not-a-url");
    await page.getByLabel("Name (English)").fill("Automation Place Updated");
    await page.getByRole("button", { name: "Save changes", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/places/${createdPlaceId}\\?error=invalid-source-url`));
    assert.equal(await page.getByLabel("Name (English)").inputValue(), "Automation Place Updated");
    assert.equal(await page.getByLabel("Summary (Khmer)").inputValue(), "សេចក្ដីសង្ខេបសម្រាប់តេស្ត");
    assert.equal(await page.getByLabel("Content sources").inputValue(), "not-a-url");
    await page.getByLabel("Content sources").fill("https://example.com/automation");
    await page.getByRole("button", { name: "Save changes", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/places/${createdPlaceId}\\?saved=draft`));
    assert.equal(tables.places.find((place) => place.id === createdPlaceId).name_en, "Automation Place Updated");
    await page.getByRole("button", { name: "Publish", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/places/${createdPlaceId}\\?saved=published`));
    assert.equal(tables.places.find((place) => place.id === createdPlaceId).publication_status, "published");
    await page.getByRole("button", { name: "Pause", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/places/${createdPlaceId}\\?saved=paused`));
    assert.equal(tables.places.find((place) => place.id === createdPlaceId).publication_status, "paused");
    await page.getByRole("button", { name: "Save draft", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/places/${createdPlaceId}\\?saved=draft`));
    assert.equal(tables.places.find((place) => place.id === createdPlaceId).publication_status, "draft");
  })();

  let createdProvinceId = 0;
  await record("create province and duplicate slug validation", async () => {
    await page.goto(`${origin}/admin/provinces/new`);
    await page.getByLabel("Name (English)").fill("Automation Province");
    await page.getByLabel("Name (Khmer)").fill("ខេត្តស្វ័យប្រវត្តិ");
    assert.equal(await page.getByLabel("Slug").inputValue(), "automation-province");
    await page.getByRole("button", { name: "Create province" }).click();
    await page.waitForURL(/\/admin\/provinces\/\d+\?created=1/);
    createdProvinceId = Number(new URL(page.url()).pathname.split("/").at(-1));
    assert.ok(tables.provinces.some((province) => province.id === createdProvinceId && province.publication_status === "draft"));
    await page.goto(`${origin}/admin/provinces/new`);
    await page.getByLabel("Name (English)").fill("Duplicate province");
    await page.getByLabel("Name (Khmer)").fill("ខេត្តស្ទួន");
    await page.getByLabel("Slug").fill("sample-province");
    await page.getByRole("button", { name: "Create province" }).click();
    await page.waitForURL(/duplicate-slug/);
    assert.match(await page.locator("body").innerText(), /already in use/);
    assert.equal(await page.getByLabel("Name (English)").inputValue(), "Duplicate province");
    assert.equal(await page.getByLabel("Slug").inputValue(), "sample-province");
  })();

  await record("province draft and publish requirements UX", async () => {
    await page.goto(`${origin}/admin/provinces/${createdProvinceId}`);
    const saveDraft = page.getByRole("button", { name: "Save draft", exact: true }).last();
    await saveDraft.click();
    await page.waitForURL(new RegExp(`/admin/provinces/${createdProvinceId}\\?saved=draft`));
    assert.equal(tables.provinces.find((province) => province.id === createdProvinceId).publication_status, "draft");
    await page.getByRole("button", { name: "Publish province", exact: true }).last().click();
    assert.match(await page.getByRole("alert").first().innerText(), /Complete these items before publishing/);
    assert.equal(tables.provinces.find((province) => province.id === createdProvinceId).publication_status, "draft", "incomplete province guide should remain a draft");
    await page.getByLabel("Banner image", { exact: true }).fill("/images/angkor-wat-header.jpg");
    await page.getByLabel("Banner image alt text (English)").fill("Automation province banner");
    await page.getByLabel("Banner image alt text (Khmer)").fill("រូបភាពខេត្តស្វ័យប្រវត្តិ");
    const content = {
      "Overview (English)": "An overview for this automated test.",
      "Overview (Khmer)": "ទិដ្ឋភាពទូទៅសម្រាប់តេស្តនេះ",
      "Things to do intro (English)": "Visit local attractions.",
      "Things to do intro (Khmer)": "ទៅទស្សនាកន្លែងទាក់ទាញ",
      "Stay guide (English)": "Stay near the town center.",
      "Stay guide (Khmer)": "ស្នាក់នៅជិតកណ្តាលក្រុង",
      "Food guide (English)": "Try local dishes.",
      "Food guide (Khmer)": "សាកល្បងម្ហូបក្នុងតំបន់",
    };
    for (const [label, value] of Object.entries(content)) await page.getByLabel(label).fill(value);
    const sourceInput = page.locator('[name="source_urls"]');
    await sourceInput.fill("not-a-url");
    await saveDraft.click();
    await page.waitForURL(new RegExp(`/admin/provinces/${createdProvinceId}\\?error=invalid-source-url`));
    assert.equal(await page.getByLabel("Overview (English)").inputValue(), content["Overview (English)"]);
    assert.equal(await sourceInput.inputValue(), "not-a-url");
    await sourceInput.fill("https://example.com/province-test");
    await page.getByRole("button", { name: "Publish province", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/provinces/${createdProvinceId}\\?saved=published`));
    assert.equal(tables.provinces.find((province) => province.id === createdProvinceId).publication_status, "published");
    await page.getByLabel("Overview (English)").fill("Updated automation province overview.");
    await page.getByRole("button", { name: "Save changes", exact: true }).last().click();
    await page.waitForURL(new RegExp(`/admin/provinces/${createdProvinceId}\\?saved=published`));
    assert.equal(tables.province_guides.find((guide) => guide.province_id === createdProvinceId).overview_en, "Updated automation province overview.");
  })();

  await record("province filters and client-side search", async () => {
    await page.goto(`${origin}/admin/provinces`);
    await page.getByLabel("Search provinces").fill("automation province");
    assert.match(await page.locator("tbody").innerText(), /Automation Province/);
    assert.doesNotMatch(await page.locator("tbody").innerText(), /Sample Province/);
    await page.getByRole("link", { name: "Published", exact: true }).click();
    await page.waitForURL(/status=published/);
    assert.match(await page.locator("tbody").innerText(), /Automation Province/);
    await page.getByRole("link", { name: "Drafts", exact: true }).click();
    await page.waitForURL(/status=draft/);
    assert.doesNotMatch(await page.locator("tbody").innerText(), /Automation Province/);
  })();

  await record("staff invitations, private email draft, link handling and revocation", async () => {
    await page.goto(origin + "/admin/users");
    await page.getByLabel("Full name").fill("New staff");
    await page.getByLabel("Work email").fill("new+staff@example.org");
    await page.locator("#staffRole").selectOption("admin");
    await page.getByRole("button", { name: "Create email invitation" }).click();
    const link = await page.locator("#inviteLink").inputValue();
    const mail = new URL(await page.getByText("Open email draft").getAttribute("href"));
    assert.equal(mail.pathname, "new+staff@example.org");
    assert.ok(mail.searchParams.get("body").includes(link));
    assert.equal(tables.staff_invitations[0].role, "admin");
    await assertNoHorizontalOverflow(page, "staff management");
    const recipient = await browser.newPage({ viewport: { width: 390, height: 844 } });
    recipient.setDefaultTimeout(8000);
    await recipient.goto(link);
    await recipient.locator("#acceptInvite").waitFor({ state: "visible" });
    assert.equal(recipient.url(), origin + "/admin/accept-invite");
    assert.equal(await recipient.locator("#inviteToken").inputValue(), new URL(link).hash.slice(1));
    await assertNoHorizontalOverflow(recipient, "accept invitation");
    await page.getByRole("button", { name: "Revoke link" }).click();
    await page.waitForURL(/saved=revoked/);
    assert.equal(tables.staff_invitations.length, 0);
    await recipient.getByLabel("Invited email").fill("new+staff@example.org");
    await recipient.locator("#password").fill("Test password 123");
    await recipient.locator("#confirm").fill("Test password 123");
    const submitted = recipient.waitForResponse(response => response.request().method() === "POST" &&
      response.url() === origin + "/admin/accept-invite");
    await recipient.getByRole("button", { name: "Continue to two-factor setup" }).click();
    assert.equal((await submitted).status(), 200);
    await recipient.getByText(/Could not activate/).waitFor();
    await recipient.close();
  })();

  await record("admin user role and access update", async () => {
    await page.goto(`${origin}/admin/users/${otherUserId}`);
    const role = page.locator('[name="role"]');
    await role.selectOption("admin");
    const active = page.locator('[name="is_active"]');
    if (await active.count()) await active.selectOption("false");
    await page.getByRole("button", { name: /save|update/i }).last().click();
    await page.waitForURL(/\/admin\/users\?saved=1/);
    assert.equal(tables.admin_users.find((u) => u.user_id === otherUserId).role, "admin");
    assert.equal(tables.admin_users.find((u) => u.user_id === otherUserId).is_active, false);
  })();

  await record("media upload, search and copy feedback", async () => {
    await page.goto(`${origin}/admin/media`);
    const png = await sharp({ create: { width: 1, height: 1, channels: 4, background: { r: 40, g: 100, b: 220, alpha: 1 } } }).png().toBuffer();
    await page.locator('input[type="file"]').setInputFiles({ name: "automation.png", mimeType: "image/png", buffer: png });
    await page.getByRole("button", { name: "Upload image", exact: true }).click();
    await page.waitForURL(/uploaded=1/);
    assert.ok(uploadedBytes > 0, "optimized image should be uploaded to mock storage");
    assert.match(await page.locator("body").innerText(), /optimized and uploaded as WebP/i);
    await page.getByRole("searchbox", { name: "Search" }).fill("automation-");
    assert.match(await page.locator("body").innerText(), /automation-/);
    const copy = page.locator("[data-copy-url]").first();
    if (await copy.count()) {
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await copy.click();
      assert.match(await page.locator("#media-copy-status").innerText(), /copied/i);
    }
  })();

  await record("publish, reorder and pause event designs on both homepages", async () => {
    const file = async (name, width, height) => ({
      name: name + ".png", mimeType: "image/png",
      buffer: await sharp("public/images/travel/" + name + ".webp").resize(width, height).png().toBuffer(),
    });
    await page.setViewportSize({ width: 1360, height: 900 });
    await page.goto(origin + "/admin/banners");
    await page.getByRole("link", { name: "Add event banner" }).click();
    await page.locator("#slide-count", { hasText: "of 8 slides" }).waitFor();
    await page.locator("#event-link").selectOption("khmer-new-year");
    assert.match(await page.locator("#title_en").inputValue(), /Khmer New Year/);
    await page.locator("#slide_seconds").fill("3");
    const slides = page.locator("[data-slide]");
    const upload = async (n, format, image, message = "Uploaded to the media library") => {
      const field = slides.nth(n).locator('[data-format="' + format + '"]');
      await field.locator("input").setInputFiles(image);
      await field.getByText(message).waitFor();
    };
    await upload(0, "desktop", await file("festival", 640, 320), "requires 1920 × 900 px");
    assert.equal(await slides.first().locator('[name="desktop"]').inputValue(), "");
    await upload(0, "desktop", await file("angkor-dawn", 1920, 900));
    await page.locator("#add-slide").click();
    await upload(1, "desktop", await file("festival", 1920, 900));
    await upload(1, "mobile", await file("festival", 1080, 1200));
    await slides.last().getByRole("button", { name: "Move slide up" }).click();
    await capture(page, "admin-event-banner");
    await page.locator("#save-banner").click();
    await page.waitForURL(/banners\/1\?saved=1/);
    const banner = tables.homepage_banners[0];
    assert.match(banner.slides[0].desktop, /festival/);
    assert.match(banner.slides[0].mobile, /1080x1200/);
    assert.equal(banner.slides[1].mobile, null);
    await page.goto(origin + "/en");
    await page.locator(".panorama").waitFor();
    if (await page.locator("#cookie-reject").isVisible()) await page.locator("#cookie-reject").click();
    const publish = async status => {
      await page.goto(origin + "/admin/banners/1");
      await page.locator("#status").selectOption(status);
      await page.locator("#save-banner").click();
      await page.waitForURL(/banners\/1\?saved=1/);
      assert.equal(banner.status, status);
    };
    await publish("published");
    await page.goto(origin + "/admin");
    assert.equal(await page.getByRole("link", { name: "Edit banner", exact: true }).getAttribute("href"), "/admin/banners/1");
    assert.match(await page.locator(".banner-thumb img").getAttribute("src"), /festival/);
    await page.goto(origin + "/en");
    const active = page.locator(".event-banners .frame:visible");
    assert.equal(await active.getAttribute("href"), "/en/events#khmer-new-year");
    assert.equal(await active.locator("img").evaluate(img => img.naturalWidth), 1920);
    await capture(page, "event-banner-desktop");
    await page.locator(".event-banners .counter", { hasText: "2 / 2" }).waitFor();
    await page.getByRole("button", { name: "Previous slide" }).click();
    await page.getByRole("button", { name: "Play slideshow" }).waitFor();
    assert.match(await active.locator("img").getAttribute("src"), /festival/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(origin + "/km");
    assert.equal(await active.getAttribute("href"), "/km/events#khmer-new-year");
    assert.equal(await active.locator("img").getAttribute("alt"), banner.title_km);
    assert.equal(await active.locator("img").evaluate(img => img.naturalWidth), 1080);
    await page.locator(".event-banners .paused").waitFor();
    await assertNoHorizontalOverflow(page, "Khmer mobile banner");
    await capture(page, "event-banner-mobile");
    await page.locator(".event-banners [data-next]").click();
    assert.match(await active.locator("picture img").getAttribute("src"), /angkor-dawn/);
    const original = banner.slides;
    banner.slides = [original[1]];
    await page.goto(origin + "/en");
    assert.equal(await page.locator(".event-banners .controls").isVisible(), false);
    assert.equal(await active.locator("img").evaluate(img => img.naturalWidth), 1920);
    banner.slides = [{ desktop: "banner-1920x900_missing.webp", mobile: null }];
    await page.goto(origin + "/en");
    await page.locator(".panorama").waitFor();
    banner.slides = original;
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await publish("paused");
    await assertNoHorizontalOverflow(page, "mobile banner editor");
    await page.goto(origin + "/km");
    await page.locator(".panorama").waitFor();
    await page.goto(origin + "/admin/banners");
    await assertNoHorizontalOverflow(page, "mobile banner list");
    await page.getByRole("link", { name: "Edit", exact: true }).click();
    await page.locator("#delete-banner").click();
    await page.waitForURL(/banners\?deleted=1/);
    assert.equal(tables.homepage_banners.length, 0);
    await page.setViewportSize({ width: 1440, height: 900 });
  })();

  await record("activity action filter", async () => {
    await page.goto(`${origin}/admin/activity`);
    assert.match(await page.locator("tbody").innerText(), /Upload|Update|Create/);
    await page.locator("#actionFilter").selectOption("publish");
    await page.waitForURL(/action=publish/);
    assert.match(await page.locator("tbody").innerText(), /Publish/);
  })();

  await record("admin layout and account settings across screen sizes", async () => {
    try {
      for (const width of [320, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        for (const path of ["", "/places/1", "/media", "/settings"]) {
          await page.goto(origin + "/admin" + path);
          await page.locator("main h1").waitFor();
          await assertNoHorizontalOverflow(page, "admin" + path + " at " + width);
          if (path === "/settings") {
            assert.equal(await page.locator("#contact-email").inputValue(), tables.site_contact[0].email);
          }
          if (path === "/places/1") {
            assert.ok(await page.locator(".admin-section-nav").evaluate(el => el.scrollWidth <= el.clientWidth),
              "all editor section links should fit at " + width);
          }
        }
      }
    } finally {
      await page.setViewportSize({ width: 1440, height: 900 });
    }
  })();

  await record("mobile navigation and overflow", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${origin}/admin/places/${createdPlaceId}`);
    await assertNoHorizontalOverflow(page, "mobile place editor");
    const actions = page.locator(".admin-save-bar").last();
    assert.ok(await actions.count(), "editor should keep save actions available");
    const menuButtons = page.locator("button");
    const visibleButtons = [];
    for (let i = 0; i < await menuButtons.count(); i++) if (await menuButtons.nth(i).isVisible()) visibleButtons.push(menuButtons.nth(i));
    const more = page.getByRole("button", { name: /more actions/i });
    if (await more.count()) { await more.click(); assert.ok(await page.getByRole("button", { name: /publish/i }).last().isVisible()); }
    await page.goto(`${origin}/admin/places`);
    await assertNoHorizontalOverflow(page, "mobile places list");
    await page.goto(`${origin}/admin`);
    await assertNoHorizontalOverflow(page, "mobile dashboard");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.locator('#adminNavigation.show a[href="/admin/banners"]').click();
    await page.waitForURL(origin + "/admin/banners");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.locator('#adminNavigation.show a[href="/admin/banners"][aria-current="page"]').waitFor();
  })();

  await record("logout", async () => {
    await page.goto(`${origin}/admin`);
    const accountMenu = page.locator(".admin-account-menu");
    await accountMenu.evaluate((node) => { node.open = true; });
    await page.locator('form[action="/api/admin/logout"]').evaluate((form) => form.requestSubmit());
    await page.waitForURL(/\/admin\/login/);
    await page.goto(`${origin}/admin`);
    await page.waitForURL(/\/admin\/login/);
  })();

  await context.close();
  await browser.close();
  if (failures.length) {
    console.error(`\n${failures.length} automated action group(s) failed.`);
    for (const { name, error } of failures) console.error(`- ${name}: ${error.stack ?? error}`);
    if (appLogs) console.error("\nAstro test-server output (tail):\n" + appLogs.slice(-6000));
    process.exitCode = 1;
  } else {
    console.log("\nAll admin end-to-end action groups passed. Data was isolated in the in-memory mock backend.");
  }
}

try {
  await runTests();
} catch (error) {
  console.error(error.stack ?? error);
  if (app?.stderr) console.error("\nAstro test-server output (tail):\n" + (appLogs ?? "").slice(-6000));
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  if (app && app.exitCode === null) { app.kill(); await Promise.race([new Promise((resolve) => app.once("exit", resolve)), delay(3000)]); }
  await new Promise((resolve) => mock.close(resolve));
}

async function assertNoHorizontalOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  assert.ok(dimensions.content <= dimensions.viewport + 1, `${label} horizontal overflow: ${dimensions.content}px > ${dimensions.viewport}px`);
}
