import { resolveListSellerDisplayName } from "@/domain/integrations/egestor/sales-order-list-snapshot";
import { notFound } from "next/navigation";
import { fetchVendaPayloadWhenMissingLines } from "@/lib/integrations/egestor/fetch-venda-payload-for-ui";
import { getSalesOrderEgestorPayload } from "@/infrastructure/db/queries/get-sales-order-egestor-payload";
import {
  getSalesOrderTimelineMeta,
  listSalesOrderFlowHistory,
} from "@/infrastructure/db/queries/list-sales-order-history-for-ui";
import { buildOrderDetailHistoryViewModel } from "./build-order-detail-history";
import { buildOrderDetailItemsViewModel } from "./build-order-detail-line-items";
import { loadOrdersPageData } from "./load-orders-page-data";
import type { OrderDetailHistoryViewModel } from "./build-order-detail-history";
import type { OrderDetailItemsViewModel } from "./build-order-detail-line-items";
import type { OrderListItem, OrderListLayout } from "./types";

export type OrderDetailPageViewModel = {
  order: OrderListItem;
  listLayout: OrderListLayout;
  egestorWebAppBaseUrl: string;
  items: OrderDetailItemsViewModel;
  history: OrderDetailHistoryViewModel;
};

export async function loadOrderDetailPageData(orderId: string): Promise<OrderDetailPageViewModel> {
  const list = await loadOrdersPageData();
  const order = list.items.find((row) => row.id === orderId);
  if (!order) {
    notFound();
  }
  let egestorPayload = await getSalesOrderEgestorPayload(orderId);
  if (order.source === "catalog") {
    egestorPayload = await fetchVendaPayloadWhenMissingLines(
      egestorPayload,
      order.egestorCode,
    );
  }
  const items = buildOrderDetailItemsViewModel(order, egestorPayload);
  const sellerName = resolveListSellerDisplayName({
    listSellerName: order.sellerName === "—" ? null : order.sellerName,
    egestorPayload,
  });
  const orderWithSeller =
    sellerName === order.sellerName ? order : { ...order, sellerName };

  const [timelineMeta, flowHistory] =
    order.source === "catalog"
      ? await Promise.all([
          getSalesOrderTimelineMeta(orderId),
          listSalesOrderFlowHistory(orderId),
        ])
      : [null, []];

  const history = buildOrderDetailHistoryViewModel({
    source: order.source,
    timelineMeta,
    flowHistory,
  });

  return {
    order: orderWithSeller,
    listLayout: list.listLayout,
    egestorWebAppBaseUrl: list.egestorWebAppBaseUrl,
    items,
    history,
  };
}
