import { SignJWT, jwtVerify } from "jose";
import type { AccessTokenClaims, UserRole } from "@/domain/auth";
import { userRoles } from "@/domain/auth";
import { ACCESS_TOKEN_TTL_SECONDS } from "./config";

export type VerifiedAccessToken = AccessTokenClaims;

function secretKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(
  claims: AccessTokenClaims,
  secret: string,
): Promise<string> {
  const payload: Record<string, string> = {
    org_id: claims.organizationId,
    session_id: claims.sessionId,
    role: claims.role,
  };
  if (claims.sectorId) {
    payload.sector_id = claims.sectorId;
  }

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(secretKey(secret));
}

export async function verifyAccessToken(
  token: string,
  secret: string,
): Promise<VerifiedAccessToken | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret));
    const userId = payload.sub;
    const organizationId = payload.org_id;
    const sessionId = payload.session_id;
    const role = payload.role;
    const sectorId = payload.sector_id;

    if (
      typeof userId !== "string" ||
      typeof organizationId !== "string" ||
      typeof sessionId !== "string" ||
      typeof role !== "string" ||
      !userRoles.includes(role as UserRole)
    ) {
      return null;
    }

    return {
      userId,
      organizationId,
      sessionId,
      role: role as UserRole,
      sectorId: typeof sectorId === "string" ? sectorId : null,
    };
  } catch {
    return null;
  }
}
