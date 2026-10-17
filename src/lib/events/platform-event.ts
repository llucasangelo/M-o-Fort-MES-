/**
 * Platform event writer (audit trail).
 * @see docs/architecture/audit-platform-events.md
 */
export type ActorType = "user" | "system" | "mcp_token" | "anonymous";

export type PlatformEventDraft = {
  action: string;
  actorType: ActorType;
  actorId?: string;
  organizationId?: string;
  entityType?: string;
  entityId?: string;
  payload?: Record<string, unknown>;
};
