import { eq } from "drizzle-orm";
import { ok, type Result } from "@/domain/result";
import { getDb } from "@/infrastructure/db/drizzle";
import { insertPlatformEvent } from "@/infrastructure/db/platform-events";
import { authSessions, users } from "@/infrastructure/db/schema";
import { buildAuthEvent } from "@/lib/events/auth-event";
import { hashRefreshToken } from "./refresh-token";
import { loadAuthSecrets } from "./config";

export type RunLogoutInput = {
  refreshToken: string | null;
  sessionId: string | null;
};

export async function runLogout(input: RunLogoutInput): Promise<Result<void, never>> {
  const secrets = loadAuthSecrets();
  const db = getDb();
  const now = new Date();

  let familyId: string | null = null;
  let userId: string | null = null;

  if (input.refreshToken) {
    const tokenHash = hashRefreshToken(input.refreshToken.trim(), secrets.refreshTokenPepper);
    const rows = await db
      .select()
      .from(authSessions)
      .where(eq(authSessions.tokenHash, tokenHash))
      .limit(1);
    if (rows[0]) {
      familyId = rows[0].familyId;
      userId = rows[0].userId;
    }
  } else if (input.sessionId) {
    const rows = await db
      .select()
      .from(authSessions)
      .where(eq(authSessions.id, input.sessionId))
      .limit(1);
    if (rows[0]) {
      familyId = rows[0].familyId;
      userId = rows[0].userId;
    }
  }

  if (!familyId || !userId) {
    return ok(undefined);
  }

  await db.transaction(async (tx) => {
    await tx
      .update(authSessions)
      .set({ revokedAt: now })
      .where(eq(authSessions.familyId, familyId));

    const userRows = await tx.select().from(users).where(eq(users.id, userId)).limit(1);
    const user = userRows[0];
    await insertPlatformEvent(
      tx,
      buildAuthEvent("auth.logout", {
        organizationId: user?.organizationId,
        userId,
        sessionId: input.sessionId ?? undefined,
      }),
      { sessionId: input.sessionId ?? undefined },
    );
  });

  return ok(undefined);
}
