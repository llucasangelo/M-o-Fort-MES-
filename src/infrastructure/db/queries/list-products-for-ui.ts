import { asc, eq } from "drizzle-orm";
import { getDb } from "../drizzle";
import { logCatalogQueryFailure } from "./log-catalog-query-failure";
import { organizations, products } from "../schema";
import { MAO_FORT_ORG_NAME } from "../import/import-vendas-2026";

export type ProductListRow = {
  id: string;
  code: string;
  name: string;
  productKind: string;
  status: string;
  egestorCodigo: string | null;
  syncedAt: Date | null;
};

export async function listProductsForUi(): Promise<ProductListRow[]> {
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
        id: products.id,
        code: products.code,
        name: products.name,
        productKind: products.productKind,
        status: products.status,
        egestorCodigo: products.egestorCodigo,
        syncedAt: products.egestorSyncedAt,
      })
      .from(products)
      .where(eq(products.organizationId, organizationId))
      .orderBy(asc(products.name));

    return rows;
  } catch (error) {
    logCatalogQueryFailure("listProductsForUi", error);
    return [];
  }
}
