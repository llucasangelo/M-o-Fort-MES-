/**
 * Rate limit policy registry.
 * @see docs/architecture/rate-limiting.md
 */
export const rateLimitPolicyIds = [
  "global.ip",
  "auth.login",
  "auth.register",
  "auth.refresh",
  "auth.logout",
  "api.read",
  "api.write",
  "integrations.egestor",
] as const;

export type RateLimitPolicyId = (typeof rateLimitPolicyIds)[number];
