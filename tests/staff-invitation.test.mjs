import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import test from "node:test";
import { acceptInvitation } from "../supabase/functions/accept-staff-invitation/redeem.ts";

test("only a matching single-use token and email can create a new staff identity", async () => {
  const token = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(token).digest("hex");
  const email = "editor@example.org";
  const password = "test long password";
  const id = crypto.randomUUID();
  let created;
  const store = {
    lookup: async digest => digest === hash && !created ? { id, email } : null,
    create: async input => { created = input; return true; },
  };
  const body = { token, email, password };
  for (const input of [null, {}, { ...body, token: hash }, { ...body, token: "bad" },
    { ...body, email: "other@example.org" }, { ...body, password: "short" },
    { ...body, password: "ក".repeat(25) }]) {
    assert.equal(await acceptInvitation(input, store), false);
  }
  assert.equal(created, undefined);
  assert.equal(await acceptInvitation({ ...body, id: "spoof", role: "super_admin" }, store), true);
  assert.deepEqual(created, { id, email, password, email_confirm: true, app_metadata: { cq_invitation: id } });
  assert.equal(await acceptInvitation(body, store), false);
});
