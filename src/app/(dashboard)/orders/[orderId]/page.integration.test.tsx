import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildOrderDetailHistoryViewModel } from "@/ui/features/orders/build-order-detail-history";
import { buildOrderDetailItemsViewModel } from "@/ui/features/orders/build-order-detail-line-items";
import { buildOrdersPageViewModel } from "@/ui/features/orders/build-orders-view-model";
import { OrderDetailWorkspace } from "@/ui/features/orders/order-detail-workspace";

vi.mock("@/ui/features/orders/load-order-detail-page-data", () => ({
  loadOrderDetailPageData: async (orderId: string) => {
    const list = buildOrdersPageViewModel([], 0);
    const order = list.items.find((row) => row.id === orderId);
    if (!order) {
      throw new Error("notFound");
    }
    return {
      order,
      listLayout: list.listLayout,
      egestorWebAppBaseUrl: list.egestorWebAppBaseUrl,
      items: buildOrderDetailItemsViewModel(order, null),
      history: buildOrderDetailHistoryViewModel({
        source: order.source,
        timelineMeta: null,
        flowHistory: [],
      }),
    };
  },
}));

import { OrderDetailPage } from "@/ui/features/orders";

describe("/orders/[orderId] page", () => {
  it("renders order detail for a demo id", async () => {
    const list = buildOrdersPageViewModel([], 0);
    const order = list.items.find((row) => row.id === "2");
    render(
      <OrderDetailWorkspace
        order={order!}
        listLayout={list.listLayout}
        egestorWebAppBaseUrl={list.egestorWebAppBaseUrl}
        items={buildOrderDetailItemsViewModel(order!, null)}
        history={buildOrderDetailHistoryViewModel({
          source: order!.source,
          timelineMeta: null,
          flowHistory: [],
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "PV-1043 · Armazém Curitiba" })).toBeInTheDocument();
  });

  it("loads detail data through OrderDetailPage", async () => {
    render(await OrderDetailPage({ orderId: "2" }));
    expect(screen.getByRole("heading", { name: "PV-1043 · Armazém Curitiba" })).toBeInTheDocument();
  });
});
