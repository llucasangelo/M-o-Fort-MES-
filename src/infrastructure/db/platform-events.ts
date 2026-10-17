import type { PlatformEventDraft } from "@/lib/events/platform-event";
import type { AppDatabase } from "./drizzle";
import { platformEvents } from "./schema";

export async function insertPlatformEvent(
  tx: Pick<AppDatabase, "insert">,
  draft: PlatformEventDraft,
  options?: { sessionId?: string; requestId?: string; severity?: "info" | "warning" | "error" },
): Promise<void> {
  await tx.insert(platformEvents).values({
    organizationId: draft.organizationId ?? null,
    actorType: draft.actorType,
    actorId: draft.actorId ?? null,
    sessionId: options?.sessionId ?? null,
    requestId: options?.requestId ?? null,
    action: draft.action,
    entityType: draft.entityType ?? null,
    entityId: draft.entityId ?? null,
    severity: options?.severity ?? "info",
    payload: draft.payload ?? {},
  });
}
