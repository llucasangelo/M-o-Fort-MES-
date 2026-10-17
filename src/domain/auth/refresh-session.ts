import { err, ok, type Result } from "@/domain/result";
import type { UserRole } from "./types";

const SECTOR_TERMINAL_REFRESH_DAYS = 30;
const DEFAULT_REFRESH_DAYS = 14;

export function refreshLifetimeDaysForRole(role: UserRole): number {
  return role === "sector_terminal" ? SECTOR_TERMINAL_REFRESH_DAYS : DEFAULT_REFRESH_DAYS;
}

export type RefreshSessionInput = {
  sessionId: string;
  familyId: string;
  userId: string;
  revokedAt: Date | null;
  expiresAt: Date;
  replacedBySessionId: string | null;
  now: Date;
};

export type RefreshSessionError =
  | { code: "session_not_found" }
  | { code: "session_revoked" }
  | { code: "session_expired" }
  | { code: "session_replaced" };

export type RefreshSessionResult = {
  revokeFamily: boolean;
};

/** Detect invalid refresh use; reuse of a rotated token revokes the whole family. */
export function rotateRefreshSession(
  input: RefreshSessionInput,
): Result<RefreshSessionResult, RefreshSessionError> {
  if (input.revokedAt !== null) {
    return err({ code: "session_revoked" });
  }
  if (input.expiresAt.getTime() <= input.now.getTime()) {
    return err({ code: "session_expired" });
  }
  if (input.replacedBySessionId !== null) {
    return err({ code: "session_replaced" });
  }
  return ok({ revokeFamily: false });
}

export function shouldRevokeFamilyOnRefreshFailure(
  error: RefreshSessionError,
): boolean {
  return error.code === "session_replaced";
}
