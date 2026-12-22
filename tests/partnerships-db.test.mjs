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
  const signIn = n => exec(`reset role; set role authenticated; set request.jwt.claim.sub = '${id(n)}';`);
  const asGuest = () => exec("reset role; set role anon; reset request.jwt.claim.sub;");
  const denied = sql => assert.rejects(exec(sql), { code: "42501" });

  await exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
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
    insert into public.admin_users(user_id, display_name, role, is_active) values
      ('${id(1)}','Owner','super_admin',true), ('${id(2)}','Manager','admin',true),
      ('${id(3)}','Writer','editor',true), ('${id(4)}','Inactive','admin',false);
  `);
  // Use a real published record from the catalogue seed, as in production.
  await exec(await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  const [place] = await rows("select id,slug from public.places where publication_status='published' limit 1");
  const credits = () => rows(`select * from public.destination_credits('${place.slug}')`);
  await signIn(1);
  await exec("insert into partners(name, contact_email, notes) values ('Private', 'test@example.test', 'Confidential')");
  await signIn(2);
  const today = "(now() at time zone 'Asia/Phnom_Penh')::date";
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
  assert.deepEqual(await credits(), [{ kind: "sponsorship", credit_en: "Brand", credit_km: "ម៉ាក" }]);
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
  await exec(`update places set publication_status='paused' where id=${place.id}`);
  assert.deepEqual(await credits(), []);
});
