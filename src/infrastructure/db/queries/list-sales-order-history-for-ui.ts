import { and, asc, eq } from "drizzle-orm";
import type { SalesOrderHistoryKind } from "../schema/sales-order-history";
import type { SalesOrderFlowStageId } from "../schema/sales-order-history";
import { getDb } from "../drizzle";
import { MAO_FORT_ORG_NAME } from "../import/import-vendas-2026";
import { organizations, salesOrderHistory, salesOrders } from "../schema";
import { logCatalogQueryFailure } from "./log-catalog-query-failure";

export type SalesOrderFlowHistoryRow = {
  id: string;
  occurredAt: Date;
  kind: SalesOrderHistoryKind;
  fromSituacaoOs: string | null;
  toSituacaoOs: string;
  targetStageId: SalesOrderFlowStageId;
};

export type SalesOrderTimelineMeta = {
  createdAt: Date;
  egestorSyncedAt: Date | null;
  egestorCodigo: string | null;
};

export async function getSalesOrderTimelineMeta(
  orderId: string,
): Promise<SalesOrderTimelineMeta | null> {
  try {
    const db = getDb();
    const org = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.name, MAO_FORT_ORG_NAME))
      .limit(1);

    const organizationId = org[0]?.id;
    if (!organizationId) {
      return null;
    }

    const rows = await db
      .select({
        createdAt: salesOrders.createdAt,
        egestorSyncedAt: salesOrders.egestorSyncedAt,
        egestorCodigo: salesOrders.egestorCodigo,
      })
      .from(salesOrders)
      .where(and(eq(salesOrders.organizationId, organizationId), eq(salesOrders.id, orderId)))
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    logCatalogQueryFailure("getSalesOrderTimelineMeta", error);
    return null;
  }
}

export async function listSalesOrderFlowHistory(
  orderId: string,
): Promise<SalesOrderFlowHistoryRow[]> {
  try {
    const db = getDb();
    const org = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.name, MAO_FORT_ORG_NAME))
      .limit(1);

    const organizationId = org[0]?.id;
    if (!organizationId) {
      return [];
    }

    const rows = await db
      .select({
        id: salesOrderHistory.id,
        occurredAt: salesOrderHistory.occurredAt,
        kind: salesOrderHistory.kind,
        fromSituacaoOs: salesOrderHistory.fromSituacaoOs,
        toSituacaoOs: salesOrderHistory.toSituacaoOs,
        targetStageId: salesOrderHistory.targetStageId,
      })
      .from(salesOrderHistory)
      .where(
        and(
          eq(salesOrderHistory.organizationId, organizationId),
          eq(salesOrderHistory.salesOrderId, orderId),
        ),
      )
      .orderBy(asc(salesOrderHistory.occurredAt));

    return rows;
  } catch (error) {
    logCatalogQueryFailure("listSalesOrderFlowHistory", error);
    return [];
  }
}
