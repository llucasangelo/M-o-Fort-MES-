import type { NextResponse } from "next/server";
import {
  accessTokenCookieOptions,
  clearAuthCookieOptions,
  refreshTokenCookieOptions,
} from "./cookies";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "./config";

export function applyAuthCookies(
  response: NextResponse,
  input: { accessToken: string; refreshToken: string; refreshMaxAgeSeconds: number },
): NextResponse {
  response.cookies.set({
    ...accessTokenCookieOptions(),
    value: input.accessToken,
  });
  response.cookies.set({
    ...refreshTokenCookieOptions(input.refreshMaxAgeSeconds),
    value: input.refreshToken,
  });
  return response;
}

export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set({ ...clearAuthCookieOptions(ACCESS_COOKIE_NAME), value: "" });
  response.cookies.set({ ...clearAuthCookieOptions(REFRESH_COOKIE_NAME), value: "" });
  return response;
}
