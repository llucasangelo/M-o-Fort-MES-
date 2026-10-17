import { ACCESS_COOKIE_NAME, ACCESS_TOKEN_TTL_SECONDS, REFRESH_COOKIE_NAME } from "./config";

export type AuthCookieOptions = {
  name: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
};

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function accessTokenCookieOptions(maxAgeSeconds = ACCESS_TOKEN_TTL_SECONDS): AuthCookieOptions {
  return {
    name: ACCESS_COOKIE_NAME,
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function refreshTokenCookieOptions(maxAgeSeconds: number): AuthCookieOptions {
  return {
    name: REFRESH_COOKIE_NAME,
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function clearAuthCookieOptions(name: string): AuthCookieOptions {
  return {
    name,
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
}
