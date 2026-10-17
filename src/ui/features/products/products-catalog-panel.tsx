"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/ui/components/empty-state";
import { Tabs } from "@/ui/components/tabs";
import { TablePagination } from "@/ui/components/table-pagination";
import { Input, Select } from "@/ui/primitives/input";
import {
  productListColumnIdToSortKey,
  productListSortToTableState,
  ProductsDataTable,
} from "./product-list-columns";
import {
  applyProductListQuery,
  filterProductListItems,
  toggleProductListSort,
  type ProductListSort,
} from "./product-list-query";
import type { ProductCatalogKind, ProductListItem, ProductsPageViewModel } from "./types";

const DEFAULT_PAGE_SIZE = 25;

const kindFilterOptions: { value: ProductCatalogKind | ""; label: string }[] = [
  { value: "", label: "Todas as famílias" },
  { value: "longarina", label: "Longarina" },
  { value: "montante", label: "Montante" },
  { value: "other", label: "Demais" },
];

type ProductListPanelProps = {
  caption: string;
  rows: readonly ProductListItem[];
  sort: ProductListSort | null;
  page: number;
  pageSize: number;
  onSortColumn: (columnId: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

function ProductListPanel({
  caption,
  rows,
  sort,
  page,
  pageSize,
  onSortColumn,
  onPageChange,
  onPageSizeChange,
}: ProductListPanelProps) {
  const listResult = useMemo(
    () =>
      applyProductListQuery(rows, {
        search: "",
        kind: "",
        sort,
        page,
        pageSize,
      }),
    [rows, sort, page, pageSize],
  );

  useEffect(() => {
    if (listResult.page !== page) {
      onPageChange(listResult.page);
    }
  }, [listResult.page, page, onPageChange]);

  if (listResult.totalCount === 0) {
    return (
      <EmptyState
        title="Nenhum produto nesta aba"
        description="Ajuste a busca, a família ou escolha outra aba."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ProductsDataTable
        caption={caption}
        rows={listResult.rows}
        sort={productListSortToTableState(sort)}
        onSortColumn={onSortColumn}
      />
      <TablePagination
        page={listResult.page}
        pageCount={listResult.pageCount}
        pageSize={pageSize}
        totalCount={listResult.totalCount}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}

type ProductsCatalogPanelProps = {
  viewModel: ProductsPageViewModel;
};

export function ProductsCatalogPanel({ viewModel }: ProductsCatalogPanelProps) {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<ProductCatalogKind | "">("");
  const [sort, setSort] = useState<ProductListSort | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(
    () => filterProductListItems(viewModel.items, query, kindFilter),
    [viewModel.items, query, kindFilter],
  );

  const catalogActive = filtered.filter((item) => item.statusLabel === "Ativo");
  const catalogArchived = filtered.filter((item) => item.statusLabel === "Arquivado");
  const demoPublished = filtered.filter((item) => item.statusLabel === "Publicado");
  const demoDraft = filtered.filter((item) => item.statusLabel === "Rascunho");

  const isCatalog = viewModel.listSource === "catalog";

  function handleSearchChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleKindChange(value: ProductCatalogKind | "") {
    setKindFilter(value);
    setPage(1);
  }

  function handleSortColumn(columnId: string) {
    const key = productListColumnIdToSortKey(columnId);
    if (!key) {
      return;
    }
    setSort((current) => toggleProductListSort(current, key));
    setPage(1);
  }

  function handlePageSizeChange(nextSize: number) {
    setPageSize(nextSize);
    setPage(1);
  }

  const panel = (caption: string, rows: readonly ProductListItem[]) => (
    <ProductListPanel
      caption={caption}
      rows={rows}
      sort={sort}
      page={page}
      pageSize={pageSize}
      onSortColumn={handleSortColumn}
      onPageChange={setPage}
      onPageSizeChange={handlePageSizeChange}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {viewModel.listNotice ? (
        <p className="rounded-md border border-border bg-surface-muted px-4 py-3 text-sm text-fg-muted">
          {viewModel.listNotice}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 @xl:flex-row">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <Input
            aria-label="Buscar produtos"
            placeholder="Código, nome ou família"
            className="pl-9"
            value={query}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>
        <Select
          aria-label="Filtrar por família"
          options={kindFilterOptions}
          value={kindFilter}
          onChange={(event) => handleKindChange(event.target.value as ProductCatalogKind | "")}
          className="@xl:w-56"
        />
      </div>

      <Tabs
        label="Situação do catálogo"
        onTabChange={() => setPage(1)}
        items={
          isCatalog
            ? [
                {
                  id: "todos",
                  label: "Todos",
                  count: filtered.length,
                  content: panel("Todos os produtos", filtered),
                },
                {
                  id: "ativos",
                  label: "Ativos",
                  count: catalogActive.length,
                  content: panel("Produtos ativos", catalogActive),
                },
                {
                  id: "arquivados",
                  label: "Arquivados",
                  count: catalogArchived.length,
                  content: panel("Produtos arquivados", catalogArchived),
                },
              ]
            : [
                {
                  id: "todos",
                  label: "Todos",
                  count: filtered.length,
                  content: panel("Todos os produtos", filtered),
                },
                {
                  id: "publicados",
                  label: "Publicados",
                  count: demoPublished.length,
                  content: panel("Produtos publicados", demoPublished),
                },
                {
                  id: "rascunhos",
                  label: "Rascunhos",
                  count: demoDraft.length,
                  content: panel("Rascunhos de produto", demoDraft),
                },
              ]
        }
      />
    </div>
  );
}
