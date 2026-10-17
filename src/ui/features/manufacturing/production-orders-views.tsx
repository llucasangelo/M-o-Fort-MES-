import { AlertTriangle } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/ui/components/data-table";
import { currentRouteStep, RouteProgress } from "@/ui/features/manufacturing/route-progress";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { Card } from "@/ui/primitives/card";
import { ProgressBar } from "@/ui/primitives/progress";
import type { ProductionOrderRow } from "./production-order-row";

const columns: readonly DataTableColumn<ProductionOrderRow>[] = [
  {
    id: "op",
    header: "OP / Pedido",
    cell: (row) => (
      <div>
        <p className="font-bold">{row.op}</p>
        <p className="text-xs text-fg-muted">
          {row.order} · {row.customer}
        </p>
      </div>
    ),
  },
  {
    id: "product",
    header: "Item",
    cell: (row) => (
      <div>
        <p className="font-semibold">{row.product}</p>
        <p className="text-xs text-fg-muted">{row.details}</p>
      </div>
    ),
  },
  {
    id: "route",
    header: "Etapas",
    cell: (row) => <RouteProgress label={`Roteiro da ${row.op}`} steps={row.steps} />,
  },
  {
    id: "progress",
    header: "Na etapa atual",
    className: "w-40",
    hideOnMobile: true,
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <span className="text-xs text-fg-muted">
          {currentRouteStep(row.steps)?.name ?? "—"} · {formatNumber(row.done)}/{formatNumber(row.quantity)}
        </span>
        <ProgressBar
          label={`Progresso da ${row.op}`}
          value={row.done}
          max={row.quantity}
          size="sm"
          tone="accent"
        />
      </div>
    ),
  },
  {
    id: "due",
    header: "Entrega",
    align: "right",
    cell: (row) =>
      row.late ? (
        <Badge tone="danger" dot>
          {row.due} · atrasada
        </Badge>
      ) : (
        row.due
      ),
  },
];

/** Every production order in progress, one row each, with its own routing as a strip. */
export function OrdersByOpView({
  orders,
  caption,
}: {
  orders: readonly ProductionOrderRow[];
  caption: string;
}) {
  return (
    <DataTable
      caption={caption}
      columns={columns}
      rows={orders}
      getRowId={(row) => row.id}
      rowClassName={(row) =>
        row.steps.some((step) => step.state === "blocked") ? "bg-danger-soft/40" : undefined
      }
      empty="Nenhuma ordem nesta visão"
    />
  );
}

/** Same orders grouped by sales order: how close each order is to being complete. */
export function OrdersBySaleView({ orders }: { orders: readonly ProductionOrderRow[] }) {
  const groups = Map.groupBy(orders, (order) => order.order);
  return (
    <div className="grid gap-4 @4xl:grid-cols-2">
      {[...groups].map(([order, ops]) => {
        const finished = ops.filter((op) => op.steps.every((step) => step.state === "done")).length;
        const late = ops.some((op) => op.late);
        return (
          <Card key={order} as="article" aria-label={`Pedido ${order}`} className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-bold">{order}</p>
                <p className="text-sm text-fg-muted">
                  {ops[0]?.customer} · entrega {ops[0]?.due}
                </p>
              </div>
              {late && (
                <Badge tone="danger">
                  <AlertTriangle aria-hidden className="size-3" />
                  Atrasado
                </Badge>
              )}
            </div>
            <p className="text-sm text-fg-muted">
              <strong className="text-fg">
                {finished} de {ops.length}
              </strong>{" "}
              OPs concluídas
            </p>
            <ProgressBar
              label={`OPs concluídas do ${order}`}
              value={finished}
              max={ops.length}
              valueText={`${finished} de ${ops.length} OPs`}
              tone={finished === ops.length ? "success" : "accent"}
            />
            <ul className="flex flex-col gap-3">
              {ops.map((op) => (
                <li key={op.id} className="flex flex-col gap-1.5 border-t border-border pt-3">
                  <p className="text-sm">
                    <strong>{op.op}</strong> · {op.product}{" "}
                    <span className="text-fg-muted">({op.details})</span>
                  </p>
                  <RouteProgress label={`Roteiro da ${op.op} no pedido`} steps={op.steps} />
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
