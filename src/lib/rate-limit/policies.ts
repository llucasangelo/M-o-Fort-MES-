/**
 * Rate limit policy registry.
 * @see docs/architecture/rate-limiting.md
 */
export const rateLimitPolicyIds = [
  "global.ip",
  "auth.login",
  "auth.register",
  "auth.refresh",
  "api.read",
  "api.write",
] as const;

export type RateLimitPolicyId = (typeof rateLimitPolicyIds)[number];
