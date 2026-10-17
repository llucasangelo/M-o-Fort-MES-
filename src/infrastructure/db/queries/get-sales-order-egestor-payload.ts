import { and, eq } from "drizzle-orm";
import { getDb } from "../drizzle";
import { MAO_FORT_ORG_NAME } from "../import/import-vendas-2026";
import { organizations, salesOrders } from "../schema";
import { logCatalogQueryFailure } from "./log-catalog-query-failure";

export async function getSalesOrderEgestorPayload(orderId: string): Promise<unknown | null> {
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
      .select({ egestorPayload: salesOrders.egestorPayload })
      .from(salesOrders)
      .where(and(eq(salesOrders.organizationId, organizationId), eq(salesOrders.id, orderId)))
      .limit(1);

    return rows[0]?.egestorPayload ?? null;
  } catch (error) {
    logCatalogQueryFailure("getSalesOrderEgestorPayload", error);
    return null;
  }
}
