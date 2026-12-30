import test from "node:test";
import assert from "node:assert/strict";
import { createBudgetGate } from "../src/lib/shared-budget.ts";

const config = { url: "https://example.test", secret: "mock-only", publishableKey: "public", production: true };

test("only scoped pseudonyms are sent and independent instances share the same subject", async () => {
  const calls = [];
  const send = async (url, options) => {
    assert.equal(url.origin, config.url);
    assert.equal(options.redirect, "error");
    assert.equal(options.headers["X-CQ-Budget"], config.secret);
    assert.equal(options.headers.cookie, undefined);
    assert.ok(!options.body.includes("visitor"));
    calls.push(JSON.parse(options.body));
    return Response.json(0);
  };
  await createBudgetGate(config, send)("search", "visitor");
  await createBudgetGate(config, send)("search", "visitor");
  await createBudgetGate(config, send)("affiliate", "visitor");
  assert.deepEqual(calls[0], calls[1]);
  assert.match(calls[0].p_subject, /^[a-f0-9]{64}$/);
  assert.notEqual(calls[0].p_subject, calls[2].p_subject);
});

test("client refusals stay personal and a route refusal is shared until retry", async () => {
  let t = 100;
  const responses = [30, 0, -10, 0, 0];
  const gate = createBudgetGate(config, async () => Response.json(responses.shift()), () => t);
  assert.equal(await gate("search", "A"), 30);
  assert.equal(await gate("search", "B"), 0);
  assert.equal(await gate("search", "C"), 10);
  t += 5000;
  assert.equal(await gate("search", "D"), 5);
  assert.equal(await gate("affiliate", "D"), 0);
  assert.equal(responses.length, 1);
  t += 5000;
  assert.equal(await gate("search", "D"), 0);
  assert.equal(responses.length, 0);
});

test("provider errors back off and keep the local aggregate ceiling across clients", async ctx => {
  ctx.mock.method(console, "warn", () => {});
  let t = 1000, tries = 0;
  const gate = createBudgetGate(config, async () => {
    if (++tries === 1) throw new Error("timeout");
    return Response.json(4);
  }, () => t);
  for (let i = 0; i < 600; i++) assert.equal(await gate("search", String(i)), 0);
  assert.equal(await gate("search", "extra"), 60);
  assert.equal(tries, 1);
  t += 60_000;
  assert.equal(await gate("search", "new"), 4);
  assert.equal(tries, 2);
});

test("development without configuration makes no remote call", async () => {
  let calls = 0;
  const gate = createBudgetGate({ ...config, production: false, secret: "" }, async () => { calls++; });
  assert.equal(await gate("verify", "staff"), 0);
  assert.equal(calls, 0);
});
