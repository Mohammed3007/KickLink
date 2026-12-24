import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

if (!process.env.TEST_DATABASE_URL) throw new Error("Requires a disposable migrated TEST_DATABASE_URL.");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
let db: typeof import("../../lib/db").db;
let tokens: typeof import("../../lib/tokens");
let limits: typeof import("../../lib/rate-limit");
const id = randomUUID();
before(async () => {
  ({ db } = await import("../../lib/db"));
  tokens = await import("../../lib/tokens");
  limits = await import("../../lib/rate-limit");
  await db.user.create({ data: { id, email: `${id}@example.test`, name: "Disposable security tester" } });
});
after(async () => {
  await db.user.delete({ where: { id } });
  await db.rateLimitBucket.deleteMany({ where: { identifier: id } });
  await db.$disconnect();
});

test("parallel attempts cannot lose rate-limit increments, including the first insert", async () => {
  const results = await Promise.all(Array.from({ length: 20 }, () => limits.checkRateLimit({
    scope: "security_concurrency", identifier: id, maxAttempts: 5, windowMs: 60_000, blockMs: 60_000,
  })));
  assert.equal(results.filter((result) => result.ok).length, 5);
  assert.equal(results.filter((result) => !result.ok).length, 15);
});

test("reset and verification links are digested at rest and consumed exactly once concurrently", async () => {
  for (const kind of ["reset", "verify"]) {
    const raw = await (kind === "reset" ? tokens.createPasswordResetToken(id) : tokens.createEmailVerificationToken(id));
    const row = kind === "reset"
      ? await db.passwordResetToken.findFirstOrThrow({ where: { userId: id } })
      : await db.emailVerificationToken.findFirstOrThrow({ where: { userId: id } });
    assert.notEqual(row.token, raw);
    assert.equal(row.token, tokens.tokenDigest(raw));
    const consume = kind === "reset" ? tokens.consumePasswordResetToken : tokens.consumeEmailVerificationToken;
    assert.equal(await consume(row.token), null, "a stolen digest must not be usable as a link");
    const attempts = await Promise.all(Array.from({ length: 12 }, () => consume(raw)));
    assert.equal(attempts.filter(Boolean).length, 1);
    assert.equal(attempts.find(Boolean), id);
  }
});

test("new reset requests invalidate older links and expired links fail closed", async () => {
  const old = await tokens.createPasswordResetToken(id);
  const current = await tokens.createPasswordResetToken(id);
  assert.equal(await tokens.consumePasswordResetToken(old), null);
  await db.passwordResetToken.updateMany({ where: { userId: id }, data: { expiresAt: new Date(0) } });
  assert.equal(await tokens.consumePasswordResetToken(current), null);
});

test("pre-release plaintext reset links work once until their original expiry", async () => {
  const raw = "c".repeat(64);
  await db.passwordResetToken.deleteMany({ where: { userId: id } });
  await db.passwordResetToken.create({ data: { userId: id, token: raw, expiresAt: new Date(Date.now() + 60_000) } });
  assert.equal(await tokens.consumePasswordResetToken(raw), id);
  assert.equal(await tokens.consumePasswordResetToken(raw), null);
});
