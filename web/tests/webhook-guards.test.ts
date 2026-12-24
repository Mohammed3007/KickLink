import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";

// Only synthetic signing fixtures: these tests make no network/provider calls.
process.env.STRIPE_SECRET_KEY = "sk_test_synthetic_fixture";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_synthetic_fixture";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function signedRequest(event: Record<string, unknown>, signature?: string) {
  const payload = JSON.stringify(event);
  const { POST } = await import("../app/api/stripe/webhook/route");
  return POST(new Request("https://fullside.example/api/stripe/webhook", {
    method: "POST", body: payload,
    headers: { "stripe-signature": signature ?? stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! }) },
  }));
}

test("unsigned webhooks fail without exposing SDK signature details", async () => {
  const response = await signedRequest({ type: "checkout.session.completed" }, "invalid");
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Invalid webhook signature." });
});

test("a valid signature does not allow events from the wrong payment mode", async () => {
  const response = await signedRequest({ type: "checkout.session.completed", livemode: true });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Webhook mode mismatch." });
});

test("foreign-currency session payments cannot enter the CAD confirmation path", async () => {
  const response = await signedRequest({ type: "checkout.session.completed", livemode: false,
    data: { object: { payment_status: "paid", currency: "usd", metadata: { userId: "fixture", gameId: "fixture" } } } });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Unexpected checkout currency." });
});

test("connected-account checkout activity cannot confirm platform registrations", async () => {
  const response = await signedRequest({ type: "checkout.session.completed", livemode: false, account: "acct_fixture", data: { object: {} } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { received: true, ignored: "connected-account checkout" });
});
