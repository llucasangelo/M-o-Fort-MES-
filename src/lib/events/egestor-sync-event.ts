import type { PlatformEventDraft } from "./platform-event";

/**
 * Stub until Postgres platform_events writer exists.
 * Returns the draft that would be persisted in the same transaction as domain writes.
 */
export type EgestorIntegrationEventAction =
  | "egestor.sync_started"
  | "egestor.sync_completed"
  | "egestor.sync_failed"
  | "egestor.webhook_received"
  | "egestor.webhook_processed"
  | "egestor.webhook_failed";

export function buildEgestorSyncEvent(
  action: EgestorIntegrationEventAction,
  payload: Record<string, unknown>,
): PlatformEventDraft {
  return {
    action,
    actorType: "system",
    entityType: "egestor_sync",
    payload,
  };
}
