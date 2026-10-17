import { NextResponse } from "next/server";
import { z } from "zod";
import { applyAuthCookies } from "@/lib/auth/apply-auth-cookies";
import { withAuthRoute } from "@/lib/auth/auth-route";
import { runLogin } from "@/lib/auth/run-login";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "validation", message: "Dados inválidos." } },
      { status: 400 },
    );
  }

  return withAuthRoute(
    request,
    "auth.login",
    async ({ request: req, ip }) => {
      const result = await runLogin({
        email: parsed.data.email,
        password: parsed.data.password,
        userAgent: req.headers.get("user-agent"),
        ip,
      });

      if (!result.ok) {
        return NextResponse.json(
          { error: { code: result.error.code, message: result.error.message } },
          { status: 401 },
        );
      }

      const response = NextResponse.json({
        user: result.value.user,
        accessToken: result.value.accessToken,
      });
      return applyAuthCookies(response, {
        accessToken: result.value.accessToken,
        refreshToken: result.value.refreshToken,
        refreshMaxAgeSeconds: result.value.refreshMaxAgeSeconds,
      });
    },
    { email: parsed.data.email.trim().toLowerCase() },
  );
}
