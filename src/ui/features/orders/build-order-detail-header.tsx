import { ProgressBar } from "@/ui/primitives/progress";
import type { PageHeaderMeta } from "@/ui/components/page-header";
import { cn } from "@/ui/lib/cn";
import type { OrderListItem, OrderListLayout } from "./types";

export type OrderDetailHeaderModel = {
  title: string;
  meta: readonly PageHeaderMeta[];
};

export function buildOrderDetailHeader(
  order: OrderListItem,
  layout: OrderListLayout,
): OrderDetailHeaderModel {
  if (layout === "egestor") {
    return {
      title: `${order.egestorCode} · ${order.customer}`,
      meta: [
        { label: "Vendedor", value: order.sellerName },
        { label: "Data", value: order.saleDateLabel },
        {
          label: "Tipo",
          value: (
            <span
              className={cn(order.saleKind === "confirmed_sale" && "text-success")}
            >
              {order.tipoLabel}
            </span>
          ),
        },
        { label: "Total", value: order.totalLabel },
      ],
    };
  }

  const quantityLabel =
    order.quantity === 0 ? "—" : String(order.quantity);

  return {
    title: `${order.number} · ${order.customer}`,
    meta: [
      { label: "Produto", value: order.product },
      { label: "Qtd.", value: quantityLabel },
      {
        label: "Progresso",
        value: (
          <ProgressBar
            label={`Progresso ${order.number}`}
            value={order.progress * 100}
            tone={
              order.state === "done"
                ? "success"
                : order.state === "blocked"
                  ? "danger"
                  : "accent"
            }
            size="sm"
            showValue={order.source === "demo"}
            className="min-w-32"
          />
        ),
      },
      { label: "Entrega", value: order.due },
    ],
  };
}
