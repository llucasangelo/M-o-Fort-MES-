import { Flame, Lock, Play } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/ui/components/data-table";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import type { OrderAttribute } from "./production-order-card";

/** One work item waiting at a sector (one step instance of one production order). */
export type SectorWorkItem = {
  id: string;
  op: string;
  order: string;
  customer: string;
  product: string;
  /** Customizations from the order line (largura, cor…), already formatted. */
  attributes: readonly OrderAttribute[];
  quantity: number;
  due: string;
  priority?: boolean;
  /** Step instructions from configuration, shown while executing. */
  instructions?: string;
};

export type SectorQueueLabels = {
  caption: string;
  position: string;
  item: string;
  product: string;
  quantity: string;
  due: string;
  next: string;
  priority: string;
  start: string;
  waiting: string;
  unit: string;
  showing: (shown: string, total: string) => string;
  empty: string;
};

export const defaultSectorQueueLabels: SectorQueueLabels = {
  caption: "Fila do setor",
  position: "#",
  item: "OP / Pedido",
  product: "Produto",
  quantity: "Qtd.",
  due: "Entrega",
  next: "Próximo",
  priority: "Prioridade",
  start: "Iniciar",
  waiting: "Na fila",
  unit: "un",
  showing: (shown, total) => `Mostrando ${shown} de ${total} itens`,
  empty: "Nada na fila deste setor",
};

export type SectorQueueProps = {
  /** Ordered queue: the first item is the next one to be worked. */
  items: readonly SectorWorkItem[];
  /** Total items in the sector (the table may show only the first page). */
  total?: number;
  /**
   * Which items the operator may start. Decided by the data layer
   * (today: only the first, and only when nothing is in progress).
   */
  isStartable: (item: SectorWorkItem, index: number) => boolean;
  onStart: (item: SectorWorkItem) => void;
  /** "large" for the operator kiosk: bigger type, rows and buttons. */
  size?: "default" | "large";
  labels?: SectorQueueLabels;
  className?: string;
};

export const attributeSummary = (item: SectorWorkItem) =>
  item.attributes.map((attribute) => attribute.value).join(" · ");

/** Everything waiting at one sector, across all orders, in work order. The first row stands out. */
export function SectorQueue({
  items,
  total = items.length,
  isStartable,
  onStart,
  size = "default",
  labels = defaultSectorQueueLabels,
  className,
}: SectorQueueProps) {
  const large = size === "large";
  const columns: DataTableColumn<SectorWorkItem>[] = [
    {
      id: "position",
      header: labels.position,
      className: "w-12 text-fg-subtle tabular-nums",
      cell: (item) => items.indexOf(item) + 1,
    },
    {
      id: "item",
      header: labels.item,
      cell: (item) => (
        <div>
          <p className="flex flex-wrap items-center gap-2 font-bold">
            {item.op}
            {items.indexOf(item) === 0 && (
              <Badge tone="accent" size={large ? "md" : "sm"} variant="solid">
                {labels.next}
              </Badge>
            )}
            {item.priority && (
              <Badge tone="danger" size={large ? "md" : "sm"}>
                <Flame aria-hidden className="size-3" />
                {labels.priority}
              </Badge>
            )}
          </p>
          <p className="text-sm text-fg-muted">
            {item.order} · {item.customer}
          </p>
        </div>
      ),
    },
    {
      id: "product",
      header: labels.product,
      cell: (item) => (
        <div>
          <p className="font-semibold">{item.product}</p>
          <p className="text-sm text-fg-muted">{attributeSummary(item)}</p>
        </div>
      ),
    },
    {
      id: "quantity",
      header: labels.quantity,
      align: "right",
      cell: (item) => (
        <span className="font-bold whitespace-nowrap tabular-nums">
          {formatNumber(item.quantity)} <span className="text-sm text-fg-muted">{labels.unit}</span>
        </span>
      ),
    },
    { id: "due", header: labels.due, hideOnMobile: true, cell: (item) => item.due },
    {
      id: "action",
      header: <span className="sr-only">Ação</span>,
      align: "right",
      cell: (item) =>
        isStartable(item, items.indexOf(item)) ? (
          <Button
            size={large ? "xl" : "lg"}
            iconLeft={<Play aria-hidden className={large ? "size-6" : "size-4"} />}
            aria-label={`${labels.start} ${item.op}`}
            onClick={() => onStart(item)}
          >
            {labels.start}
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm text-fg-subtle">
            <Lock aria-hidden className="size-4" />
            {labels.waiting}
          </span>
        ),
    },
  ];

  return (
    <div className={className}>
      <DataTable
        caption={labels.caption}
        columns={columns}
        rows={items}
        getRowId={(item) => item.id}
        empty={labels.empty}
        density={large ? "large" : "comfortable"}
        rowClassName={(_item, index) =>
          index === 0 ? "bg-accent-soft [&>td:first-child]:shadow-[inset_6px_0_0_var(--accent)]" : undefined
        }
      />
      {items.length > 0 && (
        <p className="mt-2 text-right text-sm text-fg-muted">
          {labels.showing(formatNumber(items.length), formatNumber(total))}
        </p>
      )}
    </div>
  );
}
