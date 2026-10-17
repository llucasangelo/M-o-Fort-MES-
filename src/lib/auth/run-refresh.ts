import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { refreshLifetimeDaysForRole, type UserRole } from "@/domain/auth";
import {
  rotateRefreshSession,
  shouldRevokeFamilyOnRefreshFailure,
} from "@/domain/auth/refresh-session";
import { err, ok, type Result } from "@/domain/result";
import { getDb } from "@/infrastructure/db/drizzle";
import { insertPlatformEvent } from "@/infrastructure/db/platform-events";
import { authSessions, users } from "@/infrastructure/db/schema";
import { buildAuthEvent } from "@/lib/events/auth-event";
import { signAccessToken } from "./access-token";
import { loadAuthSecrets } from "./config";
import { generateRefreshToken, hashRefreshToken } from "./refresh-token";

export type RunRefreshSuccess = {
  accessToken: string;
  refreshToken: string;
  refreshMaxAgeSeconds: number;
  user: {
    id: string;
    organizationId: string;
    email: string;
    name: string;
    role: UserRole;
    sectorId: string | null;
  };
};

export type RunRefreshError = { code: "invalid_session"; message: string };

export async function runRefresh(refreshToken: string): Promise<Result<RunRefreshSuccess, RunRefreshError>> {
  const secrets = loadAuthSecrets();
  const token = refreshToken.trim();
  if (!token) {
    return err({ code: "invalid_session", message: "Sessão inválida." });
  }

  const tokenHash = hashRefreshToken(token, secrets.refreshTokenPepper);
  const db = getDb();
  const sessionRows = await db
    .select()
    .from(authSessions)
    .where(eq(authSessions.tokenHash, tokenHash))
    .limit(1);

  const session = sessionRows[0];
  if (!session) {
    return err({ code: "invalid_session", message: "Sessão inválida." });
  }

  const now = new Date();
  const rotation = rotateRefreshSession({
    sessionId: session.id,
    familyId: session.familyId,
    userId: session.userId,
    revokedAt: session.revokedAt,
    expiresAt: session.expiresAt,
    replacedBySessionId: session.replacedBySessionId,
    now,
  });

  if (!rotation.ok) {
    if (shouldRevokeFamilyOnRefreshFailure(rotation.error)) {
      await revokeSessionFamily(session.familyId, session.userId);
    }
    return err({ code: "invalid_session", message: "Sessão inválida." });
  }

  const userRows = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
  const user = userRows[0];
  if (!user || !user.active) {
    return err({ code: "invalid_session", message: "Sessão inválida." });
  }

  const role = user.role as UserRole;
  const refreshDays = refreshLifetimeDaysForRole(role);
  const refreshMaxAgeSeconds = refreshDays * 24 * 60 * 60;
  const newSessionId = randomUUID();
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken, secrets.refreshTokenPepper);
  const expiresAt = new Date(Date.now() + refreshMaxAgeSeconds * 1000);

  await db.transaction(async (tx) => {
    await tx
      .update(authSessions)
      .set({ replacedBySessionId: newSessionId, revokedAt: now })
      .where(eq(authSessions.id, session.id));

    await tx.insert(authSessions).values({
      id: newSessionId,
      userId: user.id,
      familyId: session.familyId,
      tokenHash: newTokenHash,
      expiresAt,
      userAgent: session.userAgent,
      ipHash: session.ipHash,
    });

    await insertPlatformEvent(
      tx,
      buildAuthEvent("auth.token_refreshed", {
        organizationId: user.organizationId,
        userId: user.id,
        sessionId: newSessionId,
      }),
      { sessionId: newSessionId },
    );
  });

  const accessToken = await signAccessToken(
    {
      userId: user.id,
      organizationId: user.organizationId,
      sessionId: newSessionId,
      role,
      sectorId: user.sectorId,
    },
    secrets.accessTokenSecret,
  );

  return ok({
    accessToken,
    refreshToken: newRefreshToken,
    refreshMaxAgeSeconds,
    user: {
      id: user.id,
      organizationId: user.organizationId,
      email: user.email,
      name: user.name,
      role,
      sectorId: user.sectorId,
    },
  });
}

async function revokeSessionFamily(familyId: string, userId: string): Promise<void> {
  const db = getDb();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(authSessions)
      .set({ revokedAt: now })
      .where(eq(authSessions.familyId, familyId));

    const userRows = await tx.select().from(users).where(eq(users.id, userId)).limit(1);
    const user = userRows[0];
    await insertPlatformEvent(
      tx,
      buildAuthEvent("auth.sessions_revoked", {
        organizationId: user?.organizationId,
        userId,
        payload: { reason: "refresh_token_reuse" },
        severity: "warning",
      }),
    );
  });
}
