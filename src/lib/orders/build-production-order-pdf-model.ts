import { buildProductionOrderPdfModel } from "@/domain/orders/production-order-pdf-model";
import { maoFortProductionChecklistStages } from "@/fixtures/mao-fort/production-order-checklist-stages";
import type { OrderDetailLineItem } from "@/ui/features/orders/build-order-detail-line-items";
import { formatOrderSaleDateLabel } from "@/ui/features/orders/format-order-list";
import type { OrderListItem } from "@/ui/features/orders/types";

function formatIsoDateLabel(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "—";
  }
  return formatOrderSaleDateLabel(isoDate);
}

export function buildProductionOrderPdfModelFromOrder(input: {
  order: OrderListItem;
  saleDateIso: string | null;
  dueDateIso: string | null;
  items: readonly OrderDetailLineItem[];
}) {
  const orderNumber =
    input.order.source === "catalog" ? input.order.egestorCode : input.order.number;

  return buildProductionOrderPdfModel({
    orderNumber,
    customerName: input.order.customer,
    orderDateLabel: formatIsoDateLabel(input.saleDateIso),
    deliveryDateLabel: formatIsoDateLabel(input.dueDateIso),
    lines: input.items.map((item) => ({
      lineNumber: item.lineNumber,
      quantityLabel: item.quantityLabel,
      description: item.description,
    })),
    fallbackProduct: input.order.product,
    fallbackQuantityLabel:
      input.order.quantity > 0
        ? new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 }).format(input.order.quantity)
        : "—",
    stageLabels: maoFortProductionChecklistStages,
  });
}
