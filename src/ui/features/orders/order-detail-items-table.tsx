import type { ReactNode } from "react";
import { EmptyState } from "@/ui/components/empty-state";
import { DataTable, type DataTableColumn } from "@/ui/components/data-table";
import { CardHeader } from "@/ui/primitives/card";
import type { OrderDetailLineItem } from "./build-order-detail-line-items";

export const orderDetailItemsPanelDescription = (
  <>
    Produtos deste pedido.{" "}
    <span className="font-normal text-fg-subtle">
      Pode haver frete, despesas e outros itens no eGestor; aqui listamos somente produtos.
    </span>
  </>
);

const columns: readonly DataTableColumn<OrderDetailLineItem>[] = [
  {
    id: "line",
    header: "#",
    align: "center",
    className: "w-12",
    cell: (row) => <span className="tabular-nums">{row.lineNumber}</span>,
  },
  {
    id: "code",
    header: "Cód.",
    cell: (row) => <span className="tabular-nums">{row.productCode}</span>,
    hideOnMobile: true,
  },
  {
    id: "description",
    header: "Descrição",
    cell: (row) => <span className="font-medium">{row.description}</span>,
  },
  {
    id: "quantity",
    header: "Qtd.",
    align: "right",
    cell: (row) => <span className="tabular-nums">{row.quantityLabel}</span>,
  },
  {
    id: "unitPrice",
    header: "Preço unit.",
    align: "right",
    cell: (row) => <span className="tabular-nums">{row.unitPriceLabel}</span>,
    hideOnMobile: true,
  },
  {
    id: "discount",
    header: "Desconto",
    align: "right",
    cell: (row) => <span className="tabular-nums">{row.discountLabel}</span>,
    hideOnMobile: true,
  },
  {
    id: "total",
    header: "Total",
    align: "right",
    cell: (row) => <span className="tabular-nums font-medium">{row.totalLabel}</span>,
  },
  {
    id: "observation",
    header: "Observação",
    cell: (row) =>
      row.observation ? (
        <span className="text-sm text-fg-muted">{row.observation}</span>
      ) : (
        <span className="text-fg-subtle">—</span>
      ),
  },
];

type OrderDetailItemsSectionProps = {
  items: readonly OrderDetailLineItem[];
  orderObservations: readonly string[];
};

function OrderDetailPanel({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-4 py-3">
        <CardHeader className="mb-0" title={title} description={description} />
      </div>
      {children}
    </div>
  );
}

export function OrderDetailItemsPanel({ items, orderObservations }: OrderDetailItemsSectionProps) {
  return (
    <div className="flex min-h-0 flex-col gap-4">
      {orderObservations.length > 0 ? (
        <OrderDetailPanel title="Observações do pedido">
          <ul className="flex flex-col gap-2 p-4 text-sm text-fg-muted">
            {orderObservations.map((note) => (
              <li key={note} className="rounded-md border border-border bg-surface-muted px-3 py-2">
                {note}
              </li>
            ))}
          </ul>
        </OrderDetailPanel>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface">
        <div className="border-b border-border px-4 py-3">
          <CardHeader
            className="mb-0"
            title="Itens do pedido"
            description={orderDetailItemsPanelDescription}
          />
        </div>
        {items.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="Nenhum item disponível"
              description="Não foi possível carregar os itens desta venda. Verifique a integração com o eGestor ou abra o pedido no eGestor."
            />
          </div>
        ) : (
          <DataTable
            caption="Itens do pedido de venda"
            columns={columns}
            rows={items}
            getRowId={(row) => row.id}
            className="rounded-none border-0"
          />
        )}
      </div>
    </div>
  );
}
