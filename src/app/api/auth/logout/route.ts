import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth/access-token";
import { clearAuthCookies } from "@/lib/auth/apply-auth-cookies";
import { withAuthRoute } from "@/lib/auth/auth-route";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, loadAuthSecrets } from "@/lib/auth/config";
import { runLogout } from "@/lib/auth/run-logout";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value ?? null;
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value ?? null;
  const secrets = loadAuthSecrets();

  let sessionId: string | null = null;
  if (accessToken) {
    const claims = await verifyAccessToken(accessToken, secrets.accessTokenSecret);
    sessionId = claims?.sessionId ?? null;
  }

  return withAuthRoute(request, "auth.logout", async () => {
    await runLogout({ refreshToken, sessionId });
    const response = NextResponse.json({ ok: true });
    return clearAuthCookies(response);
  });
}
