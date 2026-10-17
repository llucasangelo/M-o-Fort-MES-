import { err, ok, type Result } from "@/domain/result";
import { resolveOrderSituacaoStageIndex } from "@/ui/features/orders/build-order-situacao-flow";
import { buildOrderDetailItemsViewModel } from "@/ui/features/orders/build-order-detail-line-items";
import { buildOrdersPageViewModel } from "@/ui/features/orders/build-orders-view-model";
import { fetchVendaPayloadWhenMissingLines } from "@/lib/integrations/egestor/fetch-venda-payload-for-ui";
import { getSalesOrderEgestorPayload } from "@/infrastructure/db/queries/get-sales-order-egestor-payload";
import { listOrdersForUi } from "@/infrastructure/db/queries/list-orders-for-ui";
import type { ProductionOrderPdfModel } from "@/domain/orders/production-order-pdf-model";
import { buildProductionOrderPdfModelFromOrder } from "./build-production-order-pdf-model";

export type LoadProductionOrderPdfError = {
  code: "not_found" | "not_eligible";
  message: string;
};

export async function loadProductionOrderPdfModel(
  orderId: string,
): Promise<Result<ProductionOrderPdfModel, LoadProductionOrderPdfError>> {
  const { rows } = await listOrdersForUi({ all: true });
  const row = rows.find((entry) => entry.id === orderId);
  if (!row) {
    return err({ code: "not_found", message: "Pedido não encontrado." });
  }

  const viewModel = buildOrdersPageViewModel(rows, rows.length);
  const order = viewModel.items.find((entry) => entry.id === orderId);
  if (!order || order.source !== "catalog") {
    return err({
      code: "not_eligible",
      message: "Ordem de produção disponível apenas para pedidos do catálogo.",
    });
  }

  const stageIndex = resolveOrderSituacaoStageIndex(order.situacaoOsLabel);
  if (stageIndex < 1) {
    return err({
      code: "not_eligible",
      message: "Envie o pedido para produção antes de imprimir a ordem.",
    });
  }

  let egestorPayload = await getSalesOrderEgestorPayload(orderId);
  egestorPayload = await fetchVendaPayloadWhenMissingLines(egestorPayload, order.egestorCode);
  const items = buildOrderDetailItemsViewModel(order, egestorPayload);

  const model = buildProductionOrderPdfModelFromOrder({
    order,
    saleDateIso: row.saleDate,
    dueDateIso: row.dueDate,
    items: items.items,
  });

  return ok(model);
}
