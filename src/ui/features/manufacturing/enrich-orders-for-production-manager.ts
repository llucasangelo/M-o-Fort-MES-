import { mapEgestorVendaProductLineItems } from "@/domain/integrations/egestor/map-venda-line-items";
import { isOrderInProductionPipeline } from "@/domain/orders/production-manager-model";
import { resolveEgestorSituacaoOsLabel } from "@/domain/integrations/egestor/sales-order-list-snapshot";
import type { OrderListRowEnriched } from "@/infrastructure/db/queries/list-orders-for-ui";
import {
  fetchVendaPayloadWhenMissingLines,
  storedPayloadHasLineItems,
} from "@/lib/integrations/egestor/fetch-venda-payload-for-ui";

const MAX_ENRICH_CONCURRENCY = 8;
const MAX_ORDERS_TO_ENRICH = 120;

function resolveEgestorCode(row: OrderListRowEnriched): string {
  if (row.egestorCodigo) {
    return row.egestorCodigo;
  }
  const match = /^PV-(\d+)$/.exec(row.number);
  return match?.[1] ?? row.number;
}

function toPipelineInput(row: OrderListRowEnriched) {
  return {
    orderId: row.id,
    orderNumber: row.number,
    egestorCodigo: resolveEgestorCode(row),
    customerName: row.listCustomerName ?? row.customerName ?? "",
    dueDateIso: row.dueDate,
    situacaoOsLabel:
      resolveEgestorSituacaoOsLabel({
        situacaoOS: row.egestorSituacaoOs,
        egestorActive: row.egestorActive,
      }) ?? "—",
    egestorActive: row.egestorActive,
    saleKind: row.saleKind,
    mesStatus: row.mesStatus,
  };
}

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index;
      index += 1;
      const item = items[current];
      if (item === undefined) {
        continue;
      }
      results[current] = await mapper(item);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

/** Fetches eGestor sale detail for pipeline orders whose stored payload has no line items. */
export async function enrichCatalogRowsForProductionManager(
  rows: readonly OrderListRowEnriched[],
): Promise<OrderListRowEnriched[]> {
  const pipeline = rows.filter((row) => isOrderInProductionPipeline(toPipelineInput(row)));
  const needsEnrich = pipeline
    .filter((row) => !storedPayloadHasLineItems(row.egestorPayload))
    .slice(0, MAX_ORDERS_TO_ENRICH);

  if (needsEnrich.length === 0) {
    return [...rows];
  }

  const enrichedById = new Map<string, OrderListRowEnriched>();

  await mapWithConcurrency(needsEnrich, MAX_ENRICH_CONCURRENCY, async (row) => {
    const payload = await fetchVendaPayloadWhenMissingLines(
      row.egestorPayload,
      resolveEgestorCode(row),
    );
    if (payload !== row.egestorPayload && mapEgestorVendaProductLineItems(payload).length > 0) {
      enrichedById.set(row.id, { ...row, egestorPayload: payload });
    }
  });

  return rows.map((row) => enrichedById.get(row.id) ?? row);
}
