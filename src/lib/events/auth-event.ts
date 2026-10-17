import type { PlatformEventDraft } from "./platform-event";

export type AuthEventAction =
  | "auth.login_success"
  | "auth.login_failed"
  | "auth.token_refreshed"
  | "auth.logout"
  | "auth.sessions_revoked";

export function buildAuthEvent(
  action: AuthEventAction,
  input: {
    organizationId?: string;
    userId?: string;
    sessionId?: string;
    payload?: Record<string, unknown>;
    severity?: "info" | "warning" | "error";
  },
): PlatformEventDraft {
  const actorType =
    action === "auth.login_failed" ? "anonymous" : input.userId ? "user" : "system";

  return {
    action,
    actorType,
    actorId: input.userId,
    organizationId: input.organizationId,
    entityType: "auth_session",
    entityId: input.sessionId,
    payload: input.payload,
  };
}
