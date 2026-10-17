import { and, eq } from "drizzle-orm";
import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import { getDb } from "../drizzle";
import { MAO_FORT_ORG_NAME } from "../import/import-vendas-2026";
import { organizations, salesOrders } from "../schema";
import { logCatalogQueryFailure } from "./log-catalog-query-failure";

export type SalesOrderForSendToProduction = {
  id: string;
  organizationId: string;
  egestorCodigo: string | null;
  egestorActive: boolean;
  saleKind: EgestorSaleKind | null;
  egestorSituacaoOs: string | null;
  egestorPayload: unknown;
};

export async function getSalesOrderForSendToProduction(
  orderId: string,
): Promise<SalesOrderForSendToProduction | null> {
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
        id: salesOrders.id,
        organizationId: salesOrders.organizationId,
        egestorCodigo: salesOrders.egestorCodigo,
        egestorActive: salesOrders.egestorActive,
        saleKind: salesOrders.saleKind,
        egestorSituacaoOs: salesOrders.egestorSituacaoOs,
        egestorPayload: salesOrders.egestorPayload,
      })
      .from(salesOrders)
      .where(and(eq(salesOrders.organizationId, organizationId), eq(salesOrders.id, orderId)))
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    logCatalogQueryFailure("getSalesOrderForSendToProduction", error);
    return null;
  }
}
