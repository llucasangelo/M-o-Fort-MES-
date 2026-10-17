import { resolveOrderSituacaoStageIndex } from "./build-order-situacao-flow";
import type { OrderListItem } from "./types";

export type OrdersKindTabId = "todos" | "vendas" | "orcamento" | "cancelados";

export type OrdersSituacaoTabId = "todos" | "espera" | "execucao" | "finalizado";

export function ordersListTabKey(kindTabId: OrdersKindTabId, situacaoTabId: OrdersSituacaoTabId): string {
  return `${kindTabId}:${situacaoTabId}`;
}

export function isOrdersKindTabFiltered(kindTabId: OrdersKindTabId): boolean {
  return kindTabId !== "todos";
}

export function isOrdersSituacaoTabFiltered(situacaoTabId: OrdersSituacaoTabId): boolean {
  return situacaoTabId !== "todos";
}

function isDemoSale(order: OrderListItem): boolean {
  return order.source === "demo" && order.state !== "blocked";
}

export function filterOrdersByKindTab(
  items: readonly OrderListItem[],
  kindTabId: OrdersKindTabId,
): OrderListItem[] {
  switch (kindTabId) {
    case "vendas":
      return items.filter(
        (order) =>
          order.state !== "blocked" &&
          (order.saleKind === "confirmed_sale" || isDemoSale(order)),
      );
    case "orcamento":
      return items.filter((order) => order.saleKind === "quote");
    case "cancelados":
      return items.filter((order) => order.state === "blocked");
    default:
      return [...items];
  }
}

const situacaoStageByTab: Record<Exclude<OrdersSituacaoTabId, "todos">, number> = {
  espera: 0,
  execucao: 1,
  finalizado: 2,
};

export function filterOrdersBySituacaoTab(
  items: readonly OrderListItem[],
  situacaoTabId: OrdersSituacaoTabId,
): OrderListItem[] {
  if (situacaoTabId === "todos") {
    return [...items];
  }
  const stageIndex = situacaoStageByTab[situacaoTabId];
  return items.filter(
    (order) => resolveOrderSituacaoStageIndex(order.situacaoOsLabel) === stageIndex,
  );
}

export function filterOrdersForListTabs(
  items: readonly OrderListItem[],
  kindTabId: OrdersKindTabId,
  situacaoTabId: OrdersSituacaoTabId,
): OrderListItem[] {
  return filterOrdersBySituacaoTab(filterOrdersByKindTab(items, kindTabId), situacaoTabId);
}
