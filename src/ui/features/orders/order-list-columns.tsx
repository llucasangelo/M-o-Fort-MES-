import { DataTable, type DataTableColumn, type DataTableSortState } from "@/ui/components/data-table";
import { Badge } from "@/ui/primitives/badge";
import { ProgressBar } from "@/ui/primitives/progress";
import { cn } from "@/ui/lib/cn";
import { EgestorVendaLink } from "./egestor-venda-link";
import { situacaoOsTextToneClass } from "./format-order-list";
import type { EgestorOrderListSortKey } from "./order-list-query";
import type { OrderListItem, OrderListLayout } from "./types";

const egestorSortColumnIds: Record<EgestorOrderListSortKey, string> = {
  code: "code",
  customer: "customer",
  seller: "seller",
  saleDate: "saleDate",
  tipo: "tipo",
  situacaoOs: "situacaoOs",
  total: "total",
};

export function orderListSortToTableState(sort: {
  key: EgestorOrderListSortKey;
  direction: "asc" | "desc";
}): DataTableSortState {
  return { columnId: egestorSortColumnIds[sort.key], direction: sort.direction };
}

export function orderListColumnIdToSortKey(columnId: string): EgestorOrderListSortKey | null {
  const entry = Object.entries(egestorSortColumnIds).find(([, id]) => id === columnId);
  return entry ? (entry[0] as EgestorOrderListSortKey) : null;
}

function buildEgestorOrderListColumns(
  egestorWebAppBaseUrl: string,
): readonly DataTableColumn<OrderListItem>[] {
  return [
    {
      id: "code",
      header: "Cód",
      sortable: true,
      cell: (row) => <span className="tabular-nums font-medium">{row.egestorCode}</span>,
    },
    {
      id: "customer",
      header: "Cliente",
      sortable: true,
      cell: (row) => row.customer,
    },
    {
      id: "seller",
      header: "Vendedor",
      sortable: true,
      cell: (row) => row.sellerName,
      hideOnMobile: true,
    },
    {
      id: "saleDate",
      header: "Data",
      sortable: true,
      cell: (row) => <span className="tabular-nums">{row.saleDateLabel}</span>,
    },
    {
      id: "tipo",
      header: "Tipo",
      sortable: true,
      cell: (row) => (
        <span
          className={cn(
            row.saleKind === "confirmed_sale" && "font-medium text-success",
          )}
        >
          {row.tipoLabel}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      id: "situacaoOs",
      header: "Situação",
      sortable: true,
      cell: (row) => (
        <span className={cn("font-medium", situacaoOsTextToneClass[row.situacaoOsTone])}>
          {row.situacaoOsLabel}
        </span>
      ),
    },
    {
      id: "total",
      header: "Total",
      align: "right",
      sortable: true,
      cell: (row) => <span className="tabular-nums">{row.totalLabel}</span>,
    },
    {
      id: "egestorLink",
      header: <span className="sr-only">Abrir no eGestor</span>,
      align: "right",
      className: "w-36",
      cell: (row) =>
        row.source === "catalog" ? (
          <EgestorVendaLink
            codigo={row.egestorCode}
            webAppBaseUrl={egestorWebAppBaseUrl}
            className="rounded-full"
            onClick={(event) => event.stopPropagation()}
          />
        ) : (
          "—"
        ),
    },
  ];
}

const workflowOrderListColumns: readonly DataTableColumn<OrderListItem>[] = [
  {
    id: "number",
    header: "Pedido",
    cell: (row) => (
      <div>
        <p className="font-bold">{row.number}</p>
        <p className="text-xs text-fg-muted">{row.customer}</p>
      </div>
    ),
  },
  { id: "product", header: "Produto", cell: (row) => row.product, hideOnMobile: true },
  {
    id: "quantity",
    header: "Qtd.",
    align: "right",
    cell: (row) => (
      <span className="tabular-nums">{row.source === "catalog" && row.quantity === 0 ? "—" : row.quantity}</span>
    ),
  },
  {
    id: "progress",
    header: "Progresso",
    hideOnMobile: true,
    className: "w-48",
    cell: (row) => (
      <ProgressBar
        label={`Progresso ${row.number}`}
        value={row.progress * 100}
        tone={row.state === "done" ? "success" : row.state === "blocked" ? "danger" : "accent"}
        size="sm"
        showValue={row.source === "demo"}
      />
    ),
  },
  {
    id: "state",
    header: "Status",
    cell: (row) => (
      <Badge tone={row.statusTone} dot>
        {row.statusLabel}
      </Badge>
    ),
  },
  { id: "due", header: "Entrega", align: "right", cell: (row) => row.due, hideOnMobile: true },
];

export function OrdersDataTable({
  caption,
  rows,
  layout,
  egestorWebAppBaseUrl,
  sort,
  onSortColumn,
  onRowClick,
}: {
  caption: string;
  rows: readonly OrderListItem[];
  layout: OrderListLayout;
  egestorWebAppBaseUrl: string;
  sort?: DataTableSortState;
  onSortColumn?: (columnId: string) => void;
  onRowClick?: (row: OrderListItem) => void;
}) {
  const columns =
    layout === "egestor"
      ? buildEgestorOrderListColumns(egestorWebAppBaseUrl)
      : workflowOrderListColumns;
  const sortable = layout === "egestor" ? sort : undefined;
  const onSort = layout === "egestor" ? onSortColumn : undefined;
  return (
    <DataTable
      caption={caption}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      sort={sortable}
      onSortColumn={onSort}
      onRowClick={onRowClick}
    />
  );
}
