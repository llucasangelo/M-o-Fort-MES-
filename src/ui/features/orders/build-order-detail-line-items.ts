import {
  extractEgestorVendaOrderObservations,
  mapEgestorVendaProductLineItems,
  type EgestorVendaLineItem,
} from "@/domain/integrations/egestor/map-venda-line-items";
import { formatOrderTotalBrl } from "./format-order-list";
import type { OrderListItem } from "./types";

export type OrderDetailLineItem = {
  id: string;
  lineNumber: number;
  productCode: string;
  description: string;
  quantityLabel: string;
  unitPriceLabel: string;
  discountLabel: string;
  totalLabel: string;
  observation: string | null;
};

export type OrderDetailItemsViewModel = {
  items: readonly OrderDetailLineItem[];
  orderObservations: readonly string[];
};

function formatQuantity(quantity: number | null): string {
  if (quantity == null) {
    return "—";
  }
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 }).format(quantity);
}

function formatMoney(amount: number | null): string {
  if (amount == null) {
    return "—";
  }
  return formatOrderTotalBrl(String(amount));
}

function mapEgestorLine(line: EgestorVendaLineItem): OrderDetailLineItem {
  return {
    id: line.id,
    lineNumber: line.lineNumber,
    productCode: line.productCode,
    description: line.description,
    quantityLabel: formatQuantity(line.quantity),
    unitPriceLabel: formatMoney(line.unitPrice),
    discountLabel: formatMoney(line.discount),
    totalLabel: formatMoney(line.lineTotal),
    observation: line.observation,
  };
}

function demoLineItems(order: OrderListItem): OrderDetailLineItem[] {
  return [
    {
      id: "demo-1",
      lineNumber: 1,
      productCode: "—",
      description: order.product,
      quantityLabel: formatQuantity(order.quantity),
      unitPriceLabel: "—",
      discountLabel: "—",
      totalLabel: "—",
      observation: null,
    },
  ];
}

export function buildOrderDetailItemsViewModel(
  order: OrderListItem,
  egestorPayload: unknown | null,
): OrderDetailItemsViewModel {
  if (order.source === "demo") {
    return { items: demoLineItems(order), orderObservations: [] };
  }

  const mapped = mapEgestorVendaProductLineItems(egestorPayload);
  return {
    items: mapped.map(mapEgestorLine),
    orderObservations: extractEgestorVendaOrderObservations(egestorPayload),
  };
}
