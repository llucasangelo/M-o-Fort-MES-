import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  align?: "left" | "right" | "center";
  /** Hide on narrow screens. */
  hideOnMobile?: boolean;
  className?: string;
};

export type DataTableProps<Row> = {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  /** Accessible caption (visually hidden unless captionVisible). */
  caption: string;
  captionVisible?: boolean;
  empty?: ReactNode;
  /** "large" is for shop-floor screens read from a distance. */
  density?: "comfortable" | "compact" | "large";
  /** Extra classes per row, e.g. to highlight the next item. Replaces the hover tint. */
  rowClassName?: (row: Row, index: number) => string | undefined;
  className?: string;
};

const densityClass = {
  compact: { cell: "px-3 py-2", table: "text-sm" },
  comfortable: { cell: "px-4 py-3", table: "text-sm" },
  large: { cell: "px-5 py-4", table: "text-lg" },
} as const;

const alignClass = { left: "text-left", right: "text-right", center: "text-center" } as const;

export function DataTable<Row>({
  columns,
  rows,
  getRowId,
  caption,
  captionVisible = false,
  empty,
  density = "comfortable",
  rowClassName,
  className,
}: DataTableProps<Row>) {
  const cellPad = densityClass[density].cell;
  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border bg-surface", className)}>
      <table className={cn("w-full border-collapse", densityClass[density].table)}>
        <caption className={captionVisible ? "px-4 pt-4 text-left text-base font-bold" : "sr-only"}>
          {caption}
        </caption>
        <thead>
          <tr className="bg-surface-muted">
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={cn(
                  cellPad,
                  "text-xs font-semibold tracking-wide text-fg-muted uppercase",
                  alignClass[column.align ?? "left"],
                  column.hideOnMobile && "hidden md:table-cell",
                )}
              >
                {column.header}
              </th>
            ))}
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
                  rowClassName?.(row, index) ?? "hover:bg-surface-muted/60",
                )}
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
