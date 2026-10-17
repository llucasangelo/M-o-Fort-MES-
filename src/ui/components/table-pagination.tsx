import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildPageNumberWindow } from "@/ui/lib/build-page-number-window";
import { Button } from "@/ui/primitives/button";
import { Select } from "@/ui/primitives/input";
import { cn } from "@/ui/lib/cn";

export type TablePaginationProps = {
  page: number;
  pageCount: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
  className?: string;
};

const defaultPageSizes = [25, 50, 100, 350] as const;

export function TablePagination({
  page,
  pageCount,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = defaultPageSizes,
  className,
}: TablePaginationProps) {
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalCount);
  const pageNumbers = buildPageNumberWindow(page, pageCount);

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-sm text-fg-subtle">
        {totalCount === 0 ? "Nenhum item" : `Mostrando ${from}–${to} de ${totalCount}`}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-fg-muted">
          <span className="sr-only">Itens por página</span>
          <span aria-hidden>Por página</span>
          <Select
            aria-label="Itens por página"
            value={String(pageSize)}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            options={pageSizeOptions.map((size) => ({
              value: String(size),
              label: String(size),
            }))}
            className="w-20"
          />
        </label>
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            iconLeft={<ChevronLeft className="size-4" />}
            disabled={page <= 1 || totalCount === 0}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            Anterior
          </Button>
          <nav aria-label="Páginas" className="flex items-center gap-0.5">
            {pageNumbers.map((entry, index) =>
              entry === null ? (
                <span
                  key={`gap-${index}`}
                  className="px-1 text-sm text-fg-subtle"
                  aria-hidden
                >
                  …
                </span>
              ) : (
                <Button
                  key={entry}
                  type="button"
                  variant={entry === page ? "primary" : "outline"}
                  size="sm"
                  className="min-w-9 px-2 tabular-nums"
                  aria-current={entry === page ? "page" : undefined}
                  aria-label={`Página ${entry}`}
                  onClick={() => onPageChange(entry)}
                  disabled={totalCount === 0}
                >
                  {entry}
                </Button>
              ),
            )}
          </nav>
          <Button
            type="button"
            variant="outline"
            size="sm"
            iconRight={<ChevronRight className="size-4" />}
            disabled={page >= pageCount || totalCount === 0}
            onClick={() => onPageChange(page + 1)}
            aria-label="Próxima página"
          >
            Próxima
          </Button>
        </div>
      </div>
    </div>
  );
}
