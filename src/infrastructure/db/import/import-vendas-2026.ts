import { readFileSync } from "node:fs";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import type { AppDatabase } from "../drizzle";
import { customers, organizations, salesOrders } from "../schema";
import {
  egestorCodigoString,
  salesOrderNumberFromEgestor,
  type EgestorVendaListRow,
} from "./egestor-venda-row";
import { extractSalesOrderListSnapshot } from "@/domain/integrations/egestor/sales-order-list-snapshot";
import { mirrorFieldsFromEgestorVendaRow } from "./sales-order-from-egestor";

export const MAO_FORT_ORG_NAME = "Mão Fort";

export type VendasSnapshotFile = {
  meta: Record<string, unknown>;
  records: EgestorVendaListRow[];
};

export function loadVendas2026Snapshot(rootDir: string): VendasSnapshotFile {
  const filePath = path.join(
    rootDir,
    "data",
    "migrations",
    "vendas-2026.snapshot.json",
  );
  const raw = readFileSync(filePath, "utf8");
  return JSON.parse(raw) as VendasSnapshotFile;
}

export async function ensureDefaultOrganization(db: AppDatabase): Promise<string> {
  const existing = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.name, MAO_FORT_ORG_NAME))
    .limit(1);

  if (existing[0]?.id) {
    return existing[0].id;
  }

  const inserted = await db
    .insert(organizations)
    .values({ name: MAO_FORT_ORG_NAME })
    .returning({ id: organizations.id });

  const id = inserted[0]?.id;
  if (!id) {
    throw new Error("Failed to create organization");
  }
  return id;
}

export type ImportVendas2026Result = {
  organizationId: string;
  customersUpserted: number;
  salesOrdersUpserted: number;
};

export async function importVendas2026FromSnapshot(
  db: AppDatabase,
  snapshot: VendasSnapshotFile,
): Promise<ImportVendas2026Result> {
  const organizationId = await ensureDefaultOrganization(db);
  const syncedAt = new Date();

  const customerByEgestor = new Map<
    string,
    { name: string; codContato: string }
  >();

  for (const row of snapshot.records) {
    if (row.codContato == null || !row.nomeContato) {
      continue;
    }
    const cod = egestorCodigoString(row.codContato);
    customerByEgestor.set(cod, {
      codContato: cod,
      name: row.nomeContato,
    });
  }

  for (const entry of customerByEgestor.values()) {
    await db
      .insert(customers)
      .values({
        organizationId,
        name: entry.name,
        egestorCodigo: entry.codContato,
        externalRefs: { egestor: { codigo: entry.codContato } },
        egestorSyncedAt: syncedAt,
        updatedAt: syncedAt,
      })
      .onConflictDoUpdate({
        target: [customers.organizationId, customers.egestorCodigo],
        set: {
          name: entry.name,
          externalRefs: { egestor: { codigo: entry.codContato } },
          egestorSyncedAt: syncedAt,
          updatedAt: syncedAt,
        },
      });
  }

  const customerRows = await db
    .select({
      id: customers.id,
      egestorCodigo: customers.egestorCodigo,
    })
    .from(customers)
    .where(eq(customers.organizationId, organizationId));

  const customerIdByEgestor = new Map(
    customerRows
      .filter((c) => c.egestorCodigo)
      .map((c) => [c.egestorCodigo!, c.id]),
  );

  for (const row of snapshot.records) {
    const egestorCodigo = egestorCodigoString(row.codigo);
    const customerEgestor =
      row.codContato != null ? egestorCodigoString(row.codContato) : null;
    const customerId =
      customerEgestor != null
        ? customerIdByEgestor.get(customerEgestor) ?? null
        : null;

    const mirror = mirrorFieldsFromEgestorVendaRow(row);
    const listSnapshot = extractSalesOrderListSnapshot(row, {
      egestorActive: mirror.egestorActive,
    });

    await db
      .insert(salesOrders)
      .values({
        organizationId,
        number: salesOrderNumberFromEgestor(row.codigo),
        customerId,
        saleDate: row.dtVenda ?? null,
        dueDate: row.dtVenda ?? null,
        status: mirror.status,
        saleKind: mirror.saleKind,
        egestorActive: mirror.egestorActive,
        egestorCodigo,
        egestorSituacao: mirror.egestorSituacao,
        valorTotal: row.valorTotal != null ? String(row.valorTotal) : null,
        listCustomerName: listSnapshot.listCustomerName,
        listSellerName: listSnapshot.listSellerName,
        egestorSituacaoOs: listSnapshot.egestorSituacaoOs,
        externalRefs: { egestor: { codigo: egestorCodigo } },
        egestorPayload: row,
        egestorSyncedAt: syncedAt,
        updatedAt: syncedAt,
      })
      .onConflictDoUpdate({
        target: [salesOrders.organizationId, salesOrders.egestorCodigo],
        set: {
          customerId,
          saleDate: row.dtVenda ?? null,
          dueDate: row.dtVenda ?? null,
          status: mirror.status,
          saleKind: mirror.saleKind,
          egestorActive: mirror.egestorActive,
          egestorSituacao: mirror.egestorSituacao,
          valorTotal: row.valorTotal != null ? String(row.valorTotal) : null,
          listCustomerName: listSnapshot.listCustomerName,
          listSellerName: listSnapshot.listSellerName,
          egestorSituacaoOs: listSnapshot.egestorSituacaoOs,
          externalRefs: { egestor: { codigo: egestorCodigo } },
          egestorPayload: row,
          egestorSyncedAt: syncedAt,
          updatedAt: syncedAt,
        },
      });
  }

  const counts = await db.execute<{ customers: string; orders: string }>(sql`
    SELECT
      (SELECT COUNT(*)::text FROM customers WHERE organization_id = ${organizationId}) AS customers,
      (SELECT COUNT(*)::text FROM sales_orders WHERE organization_id = ${organizationId}) AS orders
  `);

  const row = counts.rows[0];

  return {
    organizationId,
    customersUpserted: Number.parseInt(row?.customers ?? "0", 10),
    salesOrdersUpserted: Number.parseInt(row?.orders ?? "0", 10),
  };
}
