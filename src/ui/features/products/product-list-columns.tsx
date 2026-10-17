import { DataTable, type DataTableColumn, type DataTableSortState } from "@/ui/components/data-table";
import { Badge } from "@/ui/primitives/badge";
import type { ProductListItem } from "./types";
import type { ProductListSortKey } from "./product-list-query";

const sortColumnIds: Record<ProductListSortKey, string> = {
  product: "product",
  kind: "kind",
  status: "status",
  updated: "updated",
};

export function productListSortToTableState(
  sort: { key: ProductListSortKey; direction: "asc" | "desc" } | null,
): DataTableSortState | undefined {
  if (sort === null) {
    return undefined;
  }
  return { columnId: sortColumnIds[sort.key], direction: sort.direction };
}

export const productListColumns: readonly DataTableColumn<ProductListItem>[] = [
  {
    id: "product",
    header: "Produto",
    sortable: true,
    cell: (row) => (
      <div>
        <p className="font-bold">{row.code}</p>
        <p className="text-xs text-fg-muted">{row.name}</p>
      </div>
    ),
  },
  {
    id: "kind",
    header: "Família",
    sortable: true,
    cell: (row) => row.kindLabel,
    hideOnMobile: true,
  },
  {
    id: "status",
    header: "Situação",
    sortable: true,
    cell: (row) => (
      <Badge tone={row.statusTone} size="sm">
        {row.statusLabel}
      </Badge>
    ),
  },
  {
    id: "updated",
    header: "Atualizado",
    sortable: true,
    cell: (row) => row.updatedAtLabel,
    hideOnMobile: true,
  },
];

type ProductsDataTableProps = {
  caption: string;
  rows: readonly ProductListItem[];
  sort?: DataTableSortState;
  onSortColumn: (columnId: string) => void;
};

export function ProductsDataTable({ caption, rows, sort, onSortColumn }: ProductsDataTableProps) {
  return (
    <DataTable
      caption={caption}
      columns={productListColumns}
      rows={rows}
      getRowId={(row) => row.id}
      sort={sort}
      onSortColumn={onSortColumn}
    />
  );
}

export function productListColumnIdToSortKey(columnId: string): ProductListSortKey | null {
  const entry = Object.entries(sortColumnIds).find(([, id]) => id === columnId);
  return entry ? (entry[0] as ProductListSortKey) : null;
}
