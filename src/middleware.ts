import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Global middleware hook for rate limiting (see docs/architecture/rate-limiting.md).
 * Stub: pass-through until Redis limiter is implemented.
 */
export function middleware(request: NextRequest) {
  void request;
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
