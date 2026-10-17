import { and, eq } from "drizzle-orm";
import type { SalesOrderHistoryKind } from "../schema/sales-order-history";
import type { SalesOrderSituacaoStageId } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { salesOrderSituacaoStageById } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { getDb } from "../drizzle";
import { salesOrderHistory, salesOrders } from "../schema";

function mergeSituacaoOsIntoPayload(payload: unknown, situacaoOs: string): unknown {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    return { situacaoOS: situacaoOs };
  }
  return { ...(payload as Record<string, unknown>), situacaoOS: situacaoOs };
}

export async function persistSalesOrderSituacaoFlowChange(input: {
  organizationId: string;
  orderId: string;
  situacaoOs: string;
  previousPayload: unknown;
  targetStageId: SalesOrderSituacaoStageId;
  previousSituacaoOs: string | null;
  historyKind: SalesOrderHistoryKind;
}): Promise<void> {
  const db = getDb();
  const syncedAt = new Date();
  const mesStatus = salesOrderSituacaoStageById(input.targetStageId).mesStatus;

  await db.transaction(async (tx) => {
    await tx
      .update(salesOrders)
      .set({
        egestorSituacaoOs: input.situacaoOs,
        egestorPayload: mergeSituacaoOsIntoPayload(input.previousPayload, input.situacaoOs),
        status: mesStatus,
        egestorSyncedAt: syncedAt,
        updatedAt: syncedAt,
      })
      .where(
        and(
          eq(salesOrders.organizationId, input.organizationId),
          eq(salesOrders.id, input.orderId),
        ),
      );

    await tx.insert(salesOrderHistory).values({
      organizationId: input.organizationId,
      salesOrderId: input.orderId,
      occurredAt: syncedAt,
      kind: input.historyKind,
      fromSituacaoOs: input.previousSituacaoOs,
      toSituacaoOs: input.situacaoOs,
      targetStageId: input.targetStageId,
    });
  });
}
