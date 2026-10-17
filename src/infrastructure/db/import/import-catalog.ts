import { readFileSync } from "node:fs";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { classifyProductName } from "@/domain/catalog/classify-product-name";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import type { AppDatabase } from "../drizzle";
import { productCategories, products } from "../schema";
import { ensureDefaultOrganization } from "./import-vendas-2026";
import { egestorCodigoString } from "./egestor-venda-row";

export type CatalogSnapshotFile = {
  meta: Record<string, unknown>;
  records: Record<string, unknown>[];
};

function loadSnapshot(rootDir: string, filename: string): CatalogSnapshotFile {
  const filePath = path.join(rootDir, "data", "migrations", filename);
  return JSON.parse(readFileSync(filePath, "utf8")) as CatalogSnapshotFile;
}

export function loadProdutosSnapshot(rootDir: string): CatalogSnapshotFile {
  return loadSnapshot(rootDir, "produtos.snapshot.json");
}

export function loadCategoriasSnapshot(rootDir: string): CatalogSnapshotFile {
  return loadSnapshot(rootDir, "categorias.snapshot.json");
}

function readString(record: Record<string, unknown>, key: string): string | null {
  const v = record[key];
  if (v === undefined || v === null) {
    return null;
  }
  return String(v);
}

function readCodigo(record: Record<string, unknown>, key: string): string | null {
  const v = record[key];
  if (typeof v === "number" || typeof v === "string") {
    return egestorCodigoString(v);
  }
  return null;
}

/** Stable unique code per eGestor row (`codigoProprio` is not unique in ERP). */
function productCodeFromEgestorCodigo(egestorCodigo: string): string {
  return `EG-${egestorCodigo}`;
}

export type ImportCatalogResult = {
  organizationId: string;
  categoriesUpserted: number;
  productsUpserted: number;
};

export async function importCatalogFromSnapshots(
  db: AppDatabase,
  produtos: CatalogSnapshotFile,
  categorias: CatalogSnapshotFile,
): Promise<ImportCatalogResult> {
  const organizationId = await ensureDefaultOrganization(db);
  const syncedAt = new Date();

  for (const row of categorias.records) {
    const codigo = readString(row, "codigo");
    const name =
      readString(row, "descricao") ??
      readString(row, "nome") ??
      (codigo ? `Categoria ${codigo}` : null);
    if (!codigo || !name) {
      continue;
    }

    await db
      .insert(productCategories)
      .values({
        organizationId,
        name,
        egestorCodigo: codigo,
        externalRefs: { egestor: { codigo } },
        egestorPayload: row,
        updatedAt: syncedAt,
      })
      .onConflictDoUpdate({
        target: [productCategories.organizationId, productCategories.egestorCodigo],
        set: {
          name,
          externalRefs: { egestor: { codigo } },
          egestorPayload: row,
          updatedAt: syncedAt,
        },
      });
  }

  for (const row of produtos.records) {
    const egestorCodigo = readCodigo(row, "codigo");
    if (egestorCodigo === null) {
      continue;
    }
    const name = readString(row, "descricao") ?? `Produto ${egestorCodigo}`;
    const code = productCodeFromEgestorCodigo(egestorCodigo);
    const productKind = classifyProductName(name, maoFortProductNameClassification);
    const arquivado = row.arquivado === true;

    await db
      .insert(products)
      .values({
        organizationId,
        code,
        name,
        productKind,
        sellable: true,
        status: arquivado ? "archived" : "active",
        egestorCodigo,
        externalRefs: { egestor: { codigo: egestorCodigo } },
        egestorPayload: row,
        egestorSyncedAt: syncedAt,
        updatedAt: syncedAt,
      })
      .onConflictDoUpdate({
        target: [products.organizationId, products.egestorCodigo],
        set: {
          code,
          name,
          productKind,
          status: arquivado ? "archived" : "active",
          externalRefs: { egestor: { codigo: egestorCodigo } },
          egestorPayload: row,
          egestorSyncedAt: syncedAt,
          updatedAt: syncedAt,
        },
      });
  }

  const counts = await db.execute<{ categories: string; products: string }>(sql`
    SELECT
      (SELECT COUNT(*)::text FROM product_categories WHERE organization_id = ${organizationId}) AS categories,
      (SELECT COUNT(*)::text FROM products WHERE organization_id = ${organizationId}) AS products
  `);

  const countRow = counts.rows[0];

  return {
    organizationId,
    categoriesUpserted: Number.parseInt(countRow?.categories ?? "0", 10),
    productsUpserted: Number.parseInt(countRow?.products ?? "0", 10),
  };
}
