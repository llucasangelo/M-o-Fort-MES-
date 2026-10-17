import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { refreshLifetimeDaysForRole, type UserRole } from "@/domain/auth";
import { err, ok, type Result } from "@/domain/result";
import { getDb } from "@/infrastructure/db/drizzle";
import { insertPlatformEvent } from "@/infrastructure/db/platform-events";
import { authSessions, users } from "@/infrastructure/db/schema";
import { buildAuthEvent } from "@/lib/events/auth-event";
import { signAccessToken } from "./access-token";
import { loadAuthSecrets } from "./config";
import { verifyPassword } from "./password";
import { generateRefreshToken, hashClientIp, hashRefreshToken } from "./refresh-token";

const INVALID_CREDENTIALS_MESSAGE = "E-mail ou senha inválidos.";

export type RunLoginInput = {
  email: string;
  password: string;
  userAgent: string | null;
  ip: string;
};

export type RunLoginSuccess = {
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

export type RunLoginError = { code: "invalid_credentials" | "user_inactive"; message: string };

export async function runLogin(
  input: RunLoginInput,
): Promise<Result<RunLoginSuccess, RunLoginError>> {
  const secrets = loadAuthSecrets();
  const email = input.email.trim().toLowerCase();
  if (!email || !input.password) {
    return err({ code: "invalid_credentials", message: INVALID_CREDENTIALS_MESSAGE });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${email}`)
    .limit(1);

  const user = rows[0];
  if (
    !user ||
    !verifyPassword(input.password, user.passwordHash, secrets.refreshTokenPepper)
  ) {
    await db.transaction(async (tx) => {
      await insertPlatformEvent(
        tx,
        buildAuthEvent("auth.login_failed", {
          payload: { reason: "invalid_credentials" },
          severity: "warning",
        }),
      );
    });
    return err({ code: "invalid_credentials", message: INVALID_CREDENTIALS_MESSAGE });
  }

  if (!user.active) {
    await db.transaction(async (tx) => {
      await insertPlatformEvent(
        tx,
        buildAuthEvent("auth.login_failed", {
          organizationId: user.organizationId,
          userId: user.id,
          payload: { reason: "user_inactive" },
          severity: "warning",
        }),
      );
    });
    return err({ code: "user_inactive", message: INVALID_CREDENTIALS_MESSAGE });
  }

  const role = user.role as UserRole;
  const refreshDays = refreshLifetimeDaysForRole(role);
  const refreshMaxAgeSeconds = refreshDays * 24 * 60 * 60;
  const sessionId = randomUUID();
  const familyId = randomUUID();
  const refreshToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken, secrets.refreshTokenPepper);
  const expiresAt = new Date(Date.now() + refreshMaxAgeSeconds * 1000);
  const ipHash = hashClientIp(input.ip, secrets.refreshTokenPepper);

  await db.transaction(async (tx) => {
    await tx.insert(authSessions).values({
      id: sessionId,
      userId: user.id,
      familyId,
      tokenHash,
      expiresAt,
      userAgent: input.userAgent,
      ipHash,
    });

    await insertPlatformEvent(
      tx,
      buildAuthEvent("auth.login_success", {
        organizationId: user.organizationId,
        userId: user.id,
        sessionId,
      }),
      { sessionId },
    );
  });

  const accessToken = await signAccessToken(
    {
      userId: user.id,
      organizationId: user.organizationId,
      sessionId,
      role,
      sectorId: user.sectorId,
    },
    secrets.accessTokenSecret,
  );

  return ok({
    accessToken,
    refreshToken,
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
