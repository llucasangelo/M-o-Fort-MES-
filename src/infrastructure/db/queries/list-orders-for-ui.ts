import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import { count, desc, eq } from "drizzle-orm";
import { getDb } from "../drizzle";
import { logCatalogQueryFailure } from "./log-catalog-query-failure";
import { MAO_FORT_ORG_NAME } from "../import/import-vendas-2026";
import { customers, organizations, salesOrders } from "../schema";

export const DEFAULT_ORDERS_SERVER_PAGE_SIZE = 350;

export type OrderListRow = {
  id: string;
  number: string;
  egestorCodigo: string | null;
  customerName: string | null;
  listCustomerName: string | null;
  listSellerName: string | null;
  egestorSituacaoOs: string | null;
  saleDate: string | null;
  dueDate: string | null;
  mesStatus: MesSalesOrderStatus;
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
  valorTotal: string | null;
  egestorPayload: unknown;
  syncedAt: Date | null;
};

function readNomeContatoFromPayload(payload: unknown): string | null {
  if (payload === null || typeof payload !== "object") {
    return null;
  }
  const nome = (payload as Record<string, unknown>).nomeContato;
  if (typeof nome !== "string" || nome.trim() === "") {
    return null;
  }
  return nome;
}

function readAtivoFromPayload(payload: unknown): boolean | null {
  if (payload === null || typeof payload !== "object") {
    return null;
  }
  const ativo = (payload as Record<string, unknown>).ativo;
  if (typeof ativo === "boolean") {
    return ativo;
  }
  return null;
}

export type OrderListRowEnriched = OrderListRow & {
  payloadNomeContato: string | null;
  payloadAtivo: boolean | null;
};

export type ListOrdersForUiResult = {
  rows: OrderListRowEnriched[];
  totalCount: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export type ListOrdersForUiOptions = {
  page?: number;
  pageSize?: number;
  /** When true, ignores page/pageSize and returns every row (for client-side filter/sort). */
  all?: boolean;
};

function enrichRows(
  rows: Omit<OrderListRowEnriched, "payloadNomeContato" | "payloadAtivo">[],
): OrderListRowEnriched[] {
  return rows.map((row) => ({
    ...row,
    payloadNomeContato: readNomeContatoFromPayload(row.egestorPayload),
    payloadAtivo: readAtivoFromPayload(row.egestorPayload),
  }));
}

export async function listOrdersForUi(
  options: ListOrdersForUiOptions = {},
): Promise<ListOrdersForUiResult> {
  const empty: ListOrdersForUiResult = {
    rows: [],
    totalCount: 0,
    page: 1,
    pageSize: options.pageSize ?? DEFAULT_ORDERS_SERVER_PAGE_SIZE,
    pageCount: 1,
  };

  try {
    const db = getDb();
    const org = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.name, MAO_FORT_ORG_NAME))
      .limit(1);

    const organizationId = org[0]?.id;
    if (!organizationId) {
      return empty;
    }

    const whereOrg = eq(salesOrders.organizationId, organizationId);

    const totalResult = await db
      .select({ value: count() })
      .from(salesOrders)
      .where(whereOrg);
    const totalCount = Number(totalResult[0]?.value ?? 0);

    const fetchAll = options.all === true;
    const pageSize = Math.max(
      1,
      fetchAll ? totalCount || 1 : (options.pageSize ?? DEFAULT_ORDERS_SERVER_PAGE_SIZE),
    );
    const pageCount = Math.max(1, Math.ceil(totalCount / pageSize) || 1);
    const page = fetchAll ? 1 : Math.min(Math.max(1, options.page ?? 1), pageCount);
    const offset = fetchAll ? 0 : (page - 1) * pageSize;

    const baseQuery = db
      .select({
        id: salesOrders.id,
        number: salesOrders.number,
        egestorCodigo: salesOrders.egestorCodigo,
        customerName: customers.name,
        listCustomerName: salesOrders.listCustomerName,
        listSellerName: salesOrders.listSellerName,
        egestorSituacaoOs: salesOrders.egestorSituacaoOs,
        saleDate: salesOrders.saleDate,
        dueDate: salesOrders.dueDate,
        mesStatus: salesOrders.status,
        saleKind: salesOrders.saleKind,
        egestorActive: salesOrders.egestorActive,
        valorTotal: salesOrders.valorTotal,
        egestorPayload: salesOrders.egestorPayload,
        syncedAt: salesOrders.egestorSyncedAt,
      })
      .from(salesOrders)
      .leftJoin(customers, eq(salesOrders.customerId, customers.id))
      .where(whereOrg)
      .orderBy(desc(salesOrders.saleDate), desc(salesOrders.number));

    const rows = fetchAll
      ? await baseQuery
      : await baseQuery.limit(pageSize).offset(offset);

    return {
      rows: enrichRows(rows),
      totalCount,
      page,
      pageSize: fetchAll ? totalCount : pageSize,
      pageCount: fetchAll ? 1 : pageCount,
    };
  } catch (error) {
    logCatalogQueryFailure("listOrdersForUi", error);
    return empty;
  }
}
