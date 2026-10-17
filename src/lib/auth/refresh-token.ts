import { createHmac, randomBytes } from "node:crypto";

export function generateRefreshToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashRefreshToken(token: string, pepper: string): string {
  return createHmac("sha256", pepper).update(token).digest("hex");
}

export function hashClientIp(ip: string, pepper: string): string {
  return createHmac("sha256", pepper).update(`ip:${ip}`).digest("hex");
}
