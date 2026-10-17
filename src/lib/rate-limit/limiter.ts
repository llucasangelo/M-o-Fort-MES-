import type { RateLimitPolicyId } from "./policies";

export type RateLimitDimensions = {
  ip?: string;
  userId?: string;
  orgId?: string;
  email?: string;
};

export type RateLimitOutcome =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

/**
 * Stub limiter — always allows until Redis is wired.
 */
export async function consumeRateLimit(
  policyId: RateLimitPolicyId,
  dimensions: RateLimitDimensions,
): Promise<RateLimitOutcome> {
  void policyId;
  void dimensions;
  return { allowed: true };
}
