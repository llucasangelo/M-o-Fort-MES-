import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { applyAuthCookies, clearAuthCookies } from "@/lib/auth/apply-auth-cookies";
import { withAuthRoute } from "@/lib/auth/auth-route";
import { REFRESH_COOKIE_NAME } from "@/lib/auth/config";
import { runRefresh } from "@/lib/auth/run-refresh";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value ?? null;

  return withAuthRoute(request, "auth.refresh", async () => {
    if (!refreshToken) {
      return NextResponse.json(
        { error: { code: "invalid_session", message: "Sessão inválida." } },
        { status: 401 },
      );
    }

    const result = await runRefresh(refreshToken);
    if (!result.ok) {
      const response = NextResponse.json(
        { error: { code: result.error.code, message: result.error.message } },
        { status: 401 },
      );
      return clearAuthCookies(response);
    }

    const response = NextResponse.json({ ok: true, user: result.value.user });
    return applyAuthCookies(response, {
      accessToken: result.value.accessToken,
      refreshToken: result.value.refreshToken,
      refreshMaxAgeSeconds: result.value.refreshMaxAgeSeconds,
    });
  });
}
