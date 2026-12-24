import { checkRateLimit, rateLimitMessage } from "@/lib/rate-limit";

/** Bound provider resource creation by a signed-in account, across instances. */
export async function billingAttemptLimit(userId: string) {
  const result = await checkRateLimit({
    scope: "billing_creation", identifier: userId,
    maxAttempts: 10, windowMs: 5 * 60_000, blockMs: 5 * 60_000,
  });
  return result.ok ? null : { error: rateLimitMessage(result) };
}
