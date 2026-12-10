// Run with: npm test

import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { submitContact } from "../app/actions/contact.ts";

const VALID = { firstName: "Ada", lastName: "Byron", email: "ada@example.com", message: "Hello" };

/** Submits the form as a visitor would, with `changes` to a valid message. */
const submit = (changes = {}) => {
  const form = new FormData();
  for (const [name, value] of Object.entries({ ...VALID, ...changes })) form.set(name, value);
  return submitContact({ status: "idle" }, form);
};

// A stand-in for the webhook: keeps what it is sent and answers with `status`,
// or never when that is null.
let received = [];
let status = 200;
const webhook = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  received.push(JSON.parse(body));
  if (status) response.writeHead(status).end();
});

before(() => new Promise((ready) => webhook.listen(0, ready)));
after(() => {
  webhook.close();
  webhook.closeAllConnections();
});

beforeEach((t) => {
  received = [];
  status = 200;
  process.env.CONTACT_WEBHOOK_URL = `http://localhost:${webhook.address().port}`;
  // The form logs its failures, which are expected here.
  t.mock?.method(console, "error", () => {});
  t.mock?.method(console, "warn", () => {});
});
afterEach(() => {
  delete process.env.CONTACT_WEBHOOK_URL;
});

test("sends a valid message to the webhook, trimmed", async () => {
  assert.deepEqual(await submit({ firstName: "  Ada " }), { status: "success" });
  assert.deepEqual(received, [VALID]);
});

test("rejects bad input, keeps what was typed and sends nothing", async () => {
  const bad = { firstName: " ", lastName: "x".repeat(81), email: "ada@example", message: "x".repeat(5001) };
  const state = await submit(bad);
  assert.equal(state.status, "error");
  assert.deepEqual(Object.keys(state.errors).sort(), ["email", "firstName", "lastName", "message"]);
  assert.equal(state.values.email, "ada@example");
  assert.deepEqual(received, []);
});

test("drops spam without saying so", async () => {
  assert.deepEqual(await submit({ website: "https://spam.example" }), { status: "success" });
  assert.deepEqual(received, []);
});

test("tells the visitor when the webhook fails", async () => {
  status = 500;
  const state = await submit();
  assert.equal(state.status, "error");
  assert.ok(state.message);
  assert.deepEqual(state.values, VALID);
});

test("gives up on a webhook that never answers", async (t) => {
  const { timeout } = AbortSignal;
  t.mock.method(AbortSignal, "timeout", () => timeout.call(AbortSignal, 50));
  status = null;
  assert.equal((await submit()).status, "error");
});

test("never claims success in production without a webhook", async (t) => {
  delete process.env.CONTACT_WEBHOOK_URL;
  process.env.NODE_ENV = "production";
  t.after(() => delete process.env.NODE_ENV);
  assert.equal((await submit()).status, "error");
});
