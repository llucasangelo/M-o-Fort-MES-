import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  align?: "left" | "right" | "center";
  /** Hide on narrow screens. */
  hideOnMobile?: boolean;
  className?: string;
  sortable?: boolean;
};

export type DataTableSortState = {
  columnId: string;
  direction: "asc" | "desc";
};

export type DataTableProps<Row> = {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  sort?: DataTableSortState;
  onSortColumn?: (columnId: string) => void;
  /** Accessible caption (visually hidden unless captionVisible). */
  caption: string;
  captionVisible?: boolean;
  empty?: ReactNode;
  /** "large" is for shop-floor screens read from a distance. */
  density?: "comfortable" | "compact" | "large";
  /** Extra classes per row, e.g. to highlight the next item. Replaces the hover tint. */
  rowClassName?: (row: Row, index: number) => string | undefined;
  onRowClick?: (row: Row) => void;
  className?: string;
};

const densityClass = {
  compact: { cell: "px-3 py-2", table: "text-sm" },
  comfortable: { cell: "px-4 py-3", table: "text-sm" },
  large: { cell: "px-5 py-4", table: "text-lg" },
} as const;

const alignClass = { left: "text-left", right: "text-right", center: "text-center" } as const;

function SortIndicator({ direction }: { direction: "asc" | "desc" }) {
  const Icon = direction === "asc" ? ArrowUp : ArrowDown;
  return <Icon className="size-3.5 shrink-0" aria-hidden />;
}

export function DataTable<Row>({
  columns,
  rows,
  getRowId,
  caption,
  captionVisible = false,
  empty,
  density = "comfortable",
  rowClassName,
  onRowClick,
  className,
  sort,
  onSortColumn,
}: DataTableProps<Row>) {
  const cellPad = densityClass[density].cell;
  const rowInteractive = onRowClick != null;

  const handleRowKeyDown = (row: Row, event: KeyboardEvent<HTMLTableRowElement>) => {
    if (!onRowClick) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border bg-surface", className)}>
      <table className={cn("w-full border-collapse", densityClass[density].table)}>
        <caption className={captionVisible ? "px-4 pt-4 text-left text-base font-bold" : "sr-only"}>
          {caption}
        </caption>
        <thead>
          <tr className="bg-surface-muted">
            {columns.map((column) => {
              const isSorted = sort?.columnId === column.id;
              const ariaSort =
                column.sortable && isSorted
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : column.sortable
                    ? "none"
                    : undefined;

              const headerContent =
                column.sortable && onSortColumn ? (
                  <button
                    type="button"
                    onClick={() => onSortColumn(column.id)}
                    className={cn(
                      "inline-flex w-full items-center gap-1.5 font-semibold uppercase transition-colors",
                      column.align === "right" && "justify-end",
                      column.align === "center" && "justify-center",
                      "hover:text-fg",
                    )}
                  >
                    <span>{column.header}</span>
                    {isSorted ? (
                      <SortIndicator direction={sort.direction} />
                    ) : (
                      <ArrowUpDown className="size-3.5 shrink-0 opacity-40" aria-hidden />
                    )}
                  </button>
                ) : (
                  column.header
                );

              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cn(
                    cellPad,
                    "text-xs font-semibold tracking-wide text-fg-muted uppercase",
                    alignClass[column.align ?? "left"],
                    column.hideOnMobile && "hidden md:table-cell",
                  )}
                >
                  {headerContent}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-fg-muted">
                {empty ?? "Nenhum registro"}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr
                key={getRowId(row)}
                className={cn(
                  "border-t border-border",
                  rowInteractive && "cursor-pointer",
                  rowClassName?.(row, index) ?? "hover:bg-surface-muted/60",
                )}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (event) => handleRowKeyDown(row, event) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      cellPad,
                      "text-fg",
                      alignClass[column.align ?? "left"],
                      column.hideOnMobile && "hidden md:table-cell",
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
