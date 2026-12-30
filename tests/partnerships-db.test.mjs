import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";

// An isolated PostgreSQL database. Only the Supabase platform schemas are stubbed.
test("business privacy, audit and destination credits after the full migration chain", async t => {
  const db = new PGlite({ extensions: { pg_trgm } });
  t.after(() => db.close());
  const exec = sql => db.exec(sql);
  const rows = async sql => (await db.query(sql)).rows;
  const id = n => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
  const signIn = (n, aal = "aal2") => exec(`reset role; set role authenticated; set request.jwt.claim.sub = '${id(n)}'; set request.jwt.claim.aal = '${aal}';`);
  const asGuest = () => exec("reset role; set role anon; reset request.jwt.claim.sub; reset request.jwt.claim.aal;");
  const denied = sql => assert.rejects(exec(sql), { code: "42501" });

  await exec(`
    create role anon;
    create role service_role bypassrls;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_app_meta_data jsonb, raw_user_meta_data jsonb);
    create table auth.sessions(id uuid primary key, user_id uuid, factor_id uuid, aal text, not_after timestamptz);
    create table auth.mfa_factors(id uuid primary key, user_id uuid, factor_type text, status text);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create function auth.jwt() returns jsonb language sql stable as $$
      select jsonb_build_object('aal', nullif(current_setting('request.jwt.claim.aal', true), ''),
        'session_id', auth.uid())
    $$;
    grant usage on schema auth to anon, authenticated;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
    create table storage.objects(bucket_id text, name text, owner_id text);
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of (await readdir(dir)).filter(name => name.endsWith(".sql")).sort()) {
    await exec(await readFile(new URL(file, dir), "utf8"));
  }
  await exec(`
    insert into auth.users select ('00000000-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid from generate_series(1,5) i;
    insert into auth.mfa_factors select id, id, 'totp', 'verified' from auth.users;
    insert into auth.sessions select id, id, id, 'aal2', null from auth.users;
    insert into public.admin_users(user_id, display_name, role, is_active) values
      ('${id(1)}','Owner','super_admin',true), ('${id(2)}','Manager','admin',true),
      ('${id(3)}','Writer','editor',true), ('${id(4)}','Inactive','admin',false);
  `);
  await t.test("revoked, expired and unverified sessions lose staff access immediately", async () => {
    const check = async expected => {
      await signIn(1);
      assert.deepEqual(await rows("select public.staff_session_active() ok"), [{ ok: expected }]);
      if (!expected) await denied("insert into public.site_contact(email) values ('invalid@example.test')");
      await exec("reset role");
    };
    await check(true);
    await exec("update auth.sessions set not_after = now() - interval '1 second'");
    await check(false);
    await exec("update auth.sessions set not_after=null; update auth.mfa_factors set status='unverified'");
    await check(false);
    await exec("update auth.mfa_factors set status='verified'; delete from auth.sessions");
    await check(false);
    await exec("insert into auth.sessions select id,id,id,'aal2',null from auth.users");
    await check(true);
  });
  await t.test("only the scoped server can debit a budget and client limits are independent", async () => {
    await exec("insert into cq_guard.keys values ('public',sha256(convert_to('test-server','UTF8')))");
    await asGuest();
    const call = "select claim_request_budget('search', repeat('a',64)) as result";
    await denied("select * from cq_guard.keys");
    await denied("select * from cq_guard.counters");
    await denied("select staff_session_active()");
    await denied(call);
    await exec(`set request.headers='{"x-cq-budget":"test-server"}'`);
    await denied("select claim_request_budget('signin',repeat('a',64))");
    for (let i=0; i<60; i++) assert.deepEqual(await rows(call), [{ result: 0 }]);
    assert.ok((await rows(call))[0].result > 0);
    assert.deepEqual(await rows(call.replace("'a'", "'b'")), [{ result: 0 }]);
    await exec("reset role; update cq_guard.counters set hits=600 where subject=''");
    await asGuest();
    assert.ok((await rows(call))[0].result < 0);
    await exec("reset role; update cq_guard.counters set expires_at=now() - interval '1 second'");
    await asGuest();
    assert.deepEqual(await rows(call), [{ result: 0 }]);
    await exec(`reset role; set request.headers='{}'`);
  });
  // Before verification only the caller's staff record is needed for setup.
  for (const aal of ["", "aal1"]) {
    for (const user of [1, 2, 3]) {
      await signIn(user, aal);
      assert.deepEqual(await rows("select user_id from public.admin_users"), [{ user_id: id(user) }]);
      await denied("insert into public.site_contact(email) values ('unverified@example.org')");
      await denied(`select public.update_admin_user('${id(3)}', 'admin', true)`);
    }
  }
  await signIn(1);
  assert.deepEqual(await rows(`select public.update_admin_user('${id(3)}', 'editor', true) as ok`), [{ ok: true }]);
  // Public contact is independent of all private partner and sign-in details.
  await signIn(1);
  await exec("insert into public.site_contact(email) values ('hello@example.org')");
  await signIn(2);
  await exec("update public.site_contact set email = 'trips@example.org'");
  await assert.rejects(exec("update public.site_contact set email = 'bad@example.org?bcc=bad'"), { code: "23514" });
  for (const user of [3, 4, 5]) {
    await signIn(user);
    assert.deepEqual(await rows("update public.site_contact set email = 'other@example.org' returning email"), []);
    await denied("insert into public.site_contact(email) values ('other@example.org')");
  }
  await asGuest();
  await denied("update public.site_contact set email = 'other@example.org'");
  await denied("delete from public.site_contact");
  assert.deepEqual(await rows("select email from public.site_contact"), [{ email: "trips@example.org" }]);
  await exec("reset role");
  // Use a real published record from the catalogue seed, as in production.
  await exec(await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  const [place, other] = await rows("select id,slug,name_en from public.places where publication_status='published' order by id limit 2");
  const credits = () => rows(`select * from public.destination_credits('${place.slug}')`);
  const click = (slug = place.slug, program = "agoda.com") =>
    db.query("select public.record_affiliate_click($1, $2)", [slug, program]);
  const report = async (days = 30, program = null) =>
    (await db.query("select * from public.affiliate_click_report($1, $2)", [days, program])).rows;
  await signIn(1);
  await exec("insert into partners(name, contact_email, notes) values ('Private', 'test@example.test', 'Confidential')");
  for (const user of [1, 2, 3]) {
    await signIn(user, "aal1");
    assert.deepEqual(await rows("select name from partners"), []);
    assert.deepEqual(await rows("select action from admin_audit_log"), []);
    await denied("insert into public.partners(name) values ('Unverified')");
  }
  await signIn(2);
  const today = "(now() at time zone 'Asia/Phnom_Penh')::date";
  await t.test("homepage schedules, admin permissions and audit history", async () => {
    const insert = `insert into homepage_banners(title_en,title_km,slides,starts_on,ends_on)
      values ('New Year','ចូលឆ្នាំ','[{"desktop":"banner-1920x900_celebration.webp","mobile":null}]',${today},${today})`;
    await exec(insert);
    const visible = () => rows("select title_en from homepage_banners");
    await asGuest();
    await denied(insert);
    await denied("delete from homepage_banners");
    assert.deepEqual(await visible(), []);
    await signIn(1);
    for (const change of ["slides='[]'", "slides='[{}]'", "slides='[{\"desktop\":\"https://example.org/a.webp\"}]'",
      "slides='[{\"desktop\":\"banner-1920x900_a.webp\",\"mobile\":\"banner-1920x900_b.webp\"}]'",
      "slide_seconds=0", "ends_on=starts_on-1"]) {
      await assert.rejects(exec("update homepage_banners set " + change), { code: "23514" });
    }
    for (const [status, shift] of [["paused", 0], ["published", 1], ["published", -1], ["published", 0]]) {
      await signIn(2);
      await exec(`update homepage_banners set status='${status}', starts_on=${today}+(${shift}), ends_on=${today}+(${shift})`);
      await asGuest();
      assert.deepEqual(await visible(), status === "published" && !shift ? [{ title_en: "New Year" }] : []);
    }
    for (const user of [3,4,5]) {
      await signIn(user);
      await denied(insert);
      assert.deepEqual(await rows("update homepage_banners set status='paused' returning id"), []);
      assert.deepEqual(await rows("delete from homepage_banners returning id"), []);
      assert.deepEqual(await rows("select action from admin_audit_log where entity_type='banner'"), []);
    }
    await signIn(2);
    await exec("delete from homepage_banners");
    const actions = await rows("select action from admin_audit_log where entity_type='banner' order by id");
    assert.deepEqual(actions.map(row => row.action), ["create","update","update","update","update","delete"]);
  });
  await exec(`insert into partner_campaigns(partner_id, title, kind, starts_on, ends_on, place_id, credit_en, credit_km)
    values (1,'Internal','sponsorship',${today},${today},${place.id},'Brand','ម៉ាក')`);
  await denied("delete from partners");
  await assert.rejects(exec("update partner_campaigns set show_credit = true, credit_en = null"), { code: "23514" });
  await assert.rejects(exec("update partner_campaigns set ends_on = starts_on - 1"), { code: "23514" });
  await exec("update partner_campaigns set show_credit=true");
  assert.deepEqual(await credits(), []);
  await exec("update partner_campaigns set show_credit=false, status='approved'");
  assert.deepEqual(await credits(), []);
  await exec("update partner_campaigns set show_credit=true");
  const audit = await rows("select entity_type, changed_fields from admin_audit_log where entity_type in ('partner','campaign')");
  assert.equal(audit.length, 5);
  assert.doesNotMatch(JSON.stringify(audit), /Confidential|test@example|Internal/);
  await asGuest();
  await denied("select * from partners");
  await denied("select * from partner_campaigns");
  assert.deepEqual(await credits(), [{ kind: "sponsorship", credit_en: "Brand", credit_km: "ម៉ាក",
    affiliate_program: null, affiliate_action: null, affiliate_url: null }]);
  assert.deepEqual(await rows("select * from public.destination_credits('other-slug')"), []);
  for (const user of [3,4,5]) {
    await signIn(user);
    assert.deepEqual(await rows("select * from partners"), []);
    assert.deepEqual(await rows("select * from partner_campaigns"), []);
    assert.deepEqual(await rows("select * from admin_audit_log where entity_type in ('partner','campaign')"), []);
    await denied("insert into partners(name) values ('Unauthorized')");
    assert.deepEqual(await rows("update partner_campaigns set show_credit=false returning id"), []);
  }
  await signIn(2);
  for (const status of ["paused", "archived"]) {
    await exec(`update partner_campaigns set status='${status}'`);
    assert.deepEqual(await credits(), []);
  }
  for (const shift of ["+ 1", "- 1"]) {
    await exec(`update partner_campaigns set status='approved', starts_on=${today} ${shift}, ends_on=${today} ${shift}`);
    assert.deepEqual(await credits(), []);
  }
  await exec(`update partner_campaigns set starts_on=${today}, ends_on=${today}, kind='collaboration'`);
  assert.equal((await credits())[0].kind, "collaboration");
  const [{ id: partnerId }] = await rows("insert into partners(name, affiliate_program, affiliate_status, notes) values ('Private brand','agoda.com','applied','Secret') returning id");
  await assert.rejects(exec("insert into partners(name, affiliate_program) values ('Copy','agoda.com')"), { code: "23505" });
  await exec(`insert into partner_campaigns(partner_id, title, kind, starts_on, ends_on, place_id, credit_en, credit_km,
    affiliate_program, affiliate_action, affiliate_url, status, show_credit)
    values (${partnerId},'Internal','affiliate',${today},${today},${place.id},'Agoda','Agoda',
    'agoda.com','stay','https://www.agoda.com/hotel?cid=123&lang=km','approved',true)`);
  for (const change of ["affiliate_url='https://www.agoda.com.evil.test/'", "affiliate_url='https://agoda.com@evil.test/'",
    "affiliate_url=null", "affiliate_action='flight'", "affiliate_program=null", "place_id=null"]) {
    await assert.rejects(exec(`update partner_campaigns set ${change} where partner_id=${partnerId}`), { code: "23514" });
  }
  await assert.rejects(exec(`update partners set affiliate_program='trip.com' where id=${partnerId}`), { code: "23503" });
  const offers = async () => (await credits()).filter(row => row.kind === "affiliate");
  assert.deepEqual(await offers(), []);
  await exec(`update partners set affiliate_status='approved' where id=${partnerId}`);
  await asGuest();
  assert.deepEqual(await offers(), [{ kind: "affiliate", credit_en: "Agoda", credit_km: "Agoda",
    affiliate_program: "agoda.com", affiliate_action: "stay", affiliate_url: "https://www.agoda.com/hotel?cid=123&lang=km" }]);
  await denied("select * from private.destination_credits('test')");
  await denied("select * from private.affiliate_clicks");
  await denied("select * from public.affiliate_click_report(30)");
  await click(other.slug);
  await click(place.slug, "trip.com");
  await click("unknown");
  await click();
  await click();
  for (const user of [3, 4, 5]) {
    await signIn(user);
    assert.deepEqual(await report(), []);
    assert.deepEqual(await rows("select * from private.affiliate_clicks"), []);
    await denied("update private.affiliate_clicks set clicks=1000");
  }
  await signIn(1);
  await denied("select public.record_affiliate_click('other', 'agoda.com')");
  await denied("delete from private.affiliate_clicks");
  assert.deepEqual(await report(1), [
    { category: "destination", label: place.name_en, clicks: 2 },
    { category: "partner", label: "agoda.com", clicks: 2 },
  ]);
  assert.deepEqual(await rows("select count(*)::int as n from private.affiliate_clicks"), [{ n: 1 }]);
  await signIn(3);
  assert.deepEqual(await rows(`update partners set affiliate_status='paused' where id=${partnerId} returning id`), []);
  await signIn(2);
  await exec(`update partners set affiliate_status='paused' where id=${partnerId}`);
  assert.deepEqual(await offers(), []);
  await asGuest();
  await click();
  await signIn(2);
  assert.equal((await report())[0].clicks, 2);
  await exec(`update partners set affiliate_status='approved' where id=${partnerId}`);
  for (const change of ["show_credit=false", "status='draft'", "status='paused'",
    `starts_on=${today} - 1, ends_on=${today} - 1`, `starts_on=${today} + 1, ends_on=${today} + 1`]) {
    await exec(`update partner_campaigns set ${change} where partner_id=${partnerId}`);
    assert.deepEqual(await offers(), []);
    await asGuest();
    await click();
    await signIn(2);
    await exec(`update partner_campaigns set status='approved', show_credit=true, starts_on=${today}, ends_on=${today} where partner_id=${partnerId}`);
  }
  assert.equal((await offers()).length, 1);
  await exec(`update places set publication_status='paused' where id=${place.id}`);
  assert.deepEqual(await credits(), []);
  await asGuest();
  await click();
  await signIn(2);
  assert.equal((await report())[0].clicks, 2);

  // Fixtures for overlapping partner/destination rankings and inclusive Cambodia dates.
  await exec(`reset role;
    insert into private.affiliate_clicks(click_day, program, place_id, clicks) values
      (${today}-6, 'klook.com', ${other.id}, 12),
      (${today}-7, 'klook.com', ${place.id}, 4),
      (${today}-29, 'agoda.com', ${other.id}, 3),
      (${today}-30, 'viator.com', ${place.id}, 60),
      (${today}-90, 'agoda.com', ${place.id}, 100)`);
  await signIn(2);
  assert.deepEqual((await report(7)).map(r => r.clicks), [12, 2, 12, 2]);
  assert.deepEqual(await report(), [
    { category: "destination", label: other.name_en, clicks: 15 },
    { category: "destination", label: place.name_en, clicks: 6 },
    { category: "partner", label: "klook.com", clicks: 16 },
    { category: "partner", label: "agoda.com", clicks: 5 },
  ]);
  assert.deepEqual((await report(30, "agoda.com")).map(r => r.clicks), [3, 2, 16, 5]);
  assert.deepEqual((await report(90)).map(r => r.clicks), [66, 15, 60, 16, 5]);
  assert.deepEqual((await report(0)).map(r => r.clicks), [166, 15, 105, 60, 16]);
  assert.deepEqual(await report(-1), []);

  await t.test("staff invitations require a verified owner and are consumed in the Auth transaction", async () => {
    const email = "staff@example.org";
    const issue = (role = "editor") => `insert into public.staff_invitations(email, display_name, role, token_hash)
      values ('${email}', 'Writer', '${role}', repeat('a',64))`;
    const pending = "select id, email, role from public.staff_invitations";
    const accept = (uid, address = email) => `insert into auth.users(id,email,raw_app_meta_data)
      values ('${uid}','${address}','{"cq_invitation":"${uid}"}')`;
    await asGuest();
    await denied(pending);
    await denied("select * from public.staff_directory()");
    await denied(issue());
    for (const [user, aal] of [[1,"aal1"], [2,"aal2"], [3,"aal2"], [4,"aal2"]]) {
      await signIn(user, aal);
      await denied(issue());
      assert.deepEqual(await rows("select * from public.staff_directory()"), []);
    }
    await signIn(1);
    await assert.rejects(exec(issue("super_admin")), { code: "23514" });
    await denied(issue().replace("token_hash)", "token_hash, expires_at)").replace("64))", "64), now())"));
    await exec(issue());
    const [{ id: first }] = await rows(pending);
    await denied("select token_hash from public.staff_invitations");
    await assert.rejects(exec(issue()), { code: "23505" });
    await signIn(2);
    assert.deepEqual(await rows(pending), []);
    await exec("delete from public.staff_invitations");
    await signIn(1);
    assert.equal((await rows(pending)).length, 1);
    await exec("delete from public.staff_invitations; reset role");
    await assert.rejects(exec(accept(first)), /invalid_invitation/);
    await signIn(1);
    await exec(issue());
    const [{ id: expired }] = await rows(pending);
    await exec("reset role; update public.staff_invitations set expires_at = now() - interval '1 day'");
    await assert.rejects(exec(accept(expired)), /invalid_invitation/);
    await signIn(1);
    await exec(issue("admin"));
    const [{ id: current }] = await rows(pending);
    await exec("reset role");
    await assert.rejects(exec(accept(current, "someone@example.org")), /invalid_invitation/);
    await exec(`insert into auth.users(id,email,raw_user_meta_data) values
      ('${current}','${email}','{"cq_invitation":"${current}","role":"super_admin"}')`);
    const membership = `select role from public.admin_users where user_id='${current}'`;
    assert.deepEqual(await rows(membership), []);
    await exec(`update auth.users set raw_app_meta_data='{"cq_invitation":"${current}"}' where id='${current}'`);
    assert.deepEqual(await rows(membership), [{role: "admin"}]);
    assert.deepEqual(await rows(pending), []);
    await signIn(1);
    assert.deepEqual(await rows(`select email from public.staff_directory() where user_id='${current}'`), [{ email }]);
    await assert.rejects(exec(issue()), /existing_account/);
    await exec(issue().replace(email, "other@example.org"));
    await exec("reset role; update public.admin_users set is_active=false where role='super_admin'");
    assert.deepEqual(await rows(pending), []);
  });
});
