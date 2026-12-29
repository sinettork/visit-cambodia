import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { createInvitation } from "../src/lib/staff-invitations.ts";

const origin = "https://admin.camboquest.site";
const form = new URLSearchParams({ email: "Test+Staff@Example.org", display_name: "Test User", role: "editor" });

test("invitation delivery stores only a digest and falls back to a private email draft", async t => {
  const previous = { RESEND_API_KEY: process.env.RESEND_API_KEY, STAFF_INVITE_FROM: process.env.STAFF_INVITE_FROM };
  t.after(() => {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  process.env.RESEND_API_KEY = "mock-key";
  process.env.STAFF_INVITE_FROM = "invites@example.org";
  let row;
  const client = { from: () => ({ insert: async input => { row = input; return { error: null }; } }) };
  let success = true;
  let message;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    message = JSON.parse(options.body);
    return new Response(null, { status: success ? 200 : 503 });
  });
  assert.deepEqual(await createInvitation(client, form, origin), { sent: true });
  assert.deepEqual(message.to, ["test+staff@example.org"]);
  const token = message.text.match(/accept-invite#([a-f0-9]{64})/)[1];
  assert.equal(row.token_hash, createHash("sha256").update(token).digest("hex"));
  assert.ok(!JSON.stringify(row).includes(token));
  success = false;
  const draft = await createInvitation(client, form, origin);
  assert.equal(draft.deliveryFailed, true);
  assert.ok(new URL(draft.mailto).searchParams.get("body").includes(draft.link));
  delete process.env.RESEND_API_KEY;
  const manual = await createInvitation(client, form, origin);
  assert.equal(manual.deliveryFailed, false);
  assert.equal(globalThis.fetch.mock.calls.length, 2);
  assert.notEqual(manual.link, draft.link);
  const unsafe = new URLSearchParams(form);
  unsafe.set("email", "person@example.org?bcc=another@example.org");
  assert.ok((await createInvitation(client, unsafe, origin)).error);
});
