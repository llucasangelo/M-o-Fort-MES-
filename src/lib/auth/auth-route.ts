import { NextResponse } from "next/server";
import { consumeRateLimit } from "@/lib/rate-limit/limiter";
import type { RateLimitPolicyId } from "@/lib/rate-limit/policies";
import { getClientIp } from "./request";

export async function withAuthRoute(
  request: Request,
  policyId: RateLimitPolicyId,
  handler: (ctx: { request: Request; ip: string }) => Promise<NextResponse>,
  dimensions?: { email?: string; sessionId?: string },
): Promise<NextResponse> {
  const ip = getClientIp(request);
  const limit = await consumeRateLimit(policyId, {
    ip,
    email: dimensions?.email,
    userId: dimensions?.sessionId,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Muitas tentativas. Tente novamente em instantes." } },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  return handler({ request, ip });
}
