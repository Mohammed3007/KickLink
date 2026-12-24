import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

function newToken() {
  return randomBytes(32).toString("hex");
}

/** Only the emailed value is usable; a read-only DB disclosure reveals no link. */
export function tokenDigest(token: string) {
  return `sha256:${createHash("sha256").update(token).digest("hex")}`;
}

const validToken = (token: string) => /^[a-f0-9]{64}$/.test(token);

const HOUR = 60 * 60 * 1000;

export async function createEmailVerificationToken(userId: string) {
  // Invalidate any previous tokens for this user.
  await db.emailVerificationToken.deleteMany({ where: { userId } });
  const token = newToken();
  await db.emailVerificationToken.create({
    data: { token: tokenDigest(token), userId, expiresAt: new Date(Date.now() + 24 * HOUR) },
  });
  return token;
}

export async function consumeEmailVerificationToken(token: string) {
  if (!validToken(token)) return null;
  // Legacy links remain usable until their original expiry (at most 24h).
  const row = await db.emailVerificationToken.findFirst({ where: { token: { in: [tokenDigest(token), token] }, expiresAt: { gt: new Date() } } });
  if (!row) return null;
  const consumed = await db.emailVerificationToken.deleteMany({ where: { id: row.id, expiresAt: { gt: new Date() } } });
  return consumed.count === 1 ? row.userId : null;
}

export async function createPasswordResetToken(userId: string) {
  await db.passwordResetToken.deleteMany({ where: { userId } });
  const token = newToken();
  await db.passwordResetToken.create({
    data: { token: tokenDigest(token), userId, expiresAt: new Date(Date.now() + HOUR) },
  });
  return token;
}

export async function consumePasswordResetToken(token: string) {
  if (!validToken(token)) return null;
  const row = await db.passwordResetToken.findFirst({ where: { token: { in: [tokenDigest(token), token] }, expiresAt: { gt: new Date() } } });
  if (!row) return null;
  const consumed = await db.passwordResetToken.deleteMany({ where: { id: row.id, expiresAt: { gt: new Date() } } });
  return consumed.count === 1 ? row.userId : null;
}
