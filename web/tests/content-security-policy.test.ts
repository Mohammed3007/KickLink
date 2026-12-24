import test from "node:test";
import assert from "node:assert/strict";
import { contentSecurityPolicy } from "../lib/content-security-policy";

test("production scripts require server authorization and dangerous browser capabilities are blocked", () => {
  const csp = contentSecurityPolicy("server-nonce");
  const scriptPolicy = csp.split(";").find((part) => part.trim().startsWith("script-src"))!;
  assert.match(scriptPolicy, /'nonce-server-nonce'/);
  assert.match(scriptPolicy, /'strict-dynamic'/);
  assert.doesNotMatch(scriptPolicy, /unsafe-inline|unsafe-eval/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /base-uri 'self'/);
});
