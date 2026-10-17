"use client";

import { Download, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/ui/components/empty-state";
import { PageHeader } from "@/ui/components/page-header";
import { TabList } from "@/ui/components/tabs";
import { TablePagination } from "@/ui/components/table-pagination";
import { Button } from "@/ui/primitives/button";
import { Input, Select } from "@/ui/primitives/input";
import {
  filterOrdersByKindTab,
  filterOrdersForListTabs,
  ordersListTabKey,
  type OrdersKindTabId,
  type OrdersSituacaoTabId,
} from "./filter-orders-list-tabs";
import {
  orderListColumnIdToSortKey,
  orderListSortToTableState,
  OrdersDataTable,
} from "./order-list-columns";
import {
  applyOrdersListDisplay,
  DEFAULT_ORDERS_CLIENT_PAGE_SIZE,
  ORDERS_CLIENT_PAGE_SIZE_OPTIONS,
  toggleEgestorOrderListSort,
  type EgestorOrderListSort,
} from "./order-list-query";
import { orderDetailPath } from "./order-detail-path";
import type { OrderListItem, OrderProductFilterKey, OrdersPageViewModel } from "./types";

const productFilterOptions: { value: OrderProductFilterKey; label: string }[] = [
  { value: "", label: "Todos os produtos" },
  { value: "montante", label: "Montante novo" },
  { value: "longarina", label: "Longarina nova" },
];

type OrdersWorkspaceProps = {
  viewModel: OrdersPageViewModel;
};

type OrderListPanelProps = {
  tabId: string;
  caption: string;
  rows: readonly OrderListItem[];
  viewModel: OrdersPageViewModel;
  search: string;
  productKey: OrderProductFilterKey;
  sort: EgestorOrderListSort | null;
  page: number;
  pageSize: number;
  onSortColumn: (columnId: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRowClick: (row: OrderListItem) => void;
};

function OrderListPanel({
  tabId,
  caption,
  rows,
  viewModel,
  search,
  productKey,
  sort,
  page,
  pageSize,
  onSortColumn,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: OrderListPanelProps) {
  const display = useMemo(
    () =>
      applyOrdersListDisplay({
        items: rows,
        tabId,
        search,
        productKey,
        sort,
        listLayout: viewModel.listLayout,
        page,
        pageSize,
      }),
    [rows, tabId, search, productKey, sort, viewModel.listLayout, page, pageSize],
  );

  useEffect(() => {
    if (display.page !== page) {
      onPageChange(display.page);
    }
  }, [display.page, page, onPageChange]);

  const tableSort =
    viewModel.listLayout === "egestor" && sort !== null
      ? orderListSortToTableState(sort)
      : undefined;

  if (display.totalCount === 0) {
    return (
      <EmptyState
        title="Nenhum pedido nesta aba"
        description="Ajuste a busca ou escolha outra aba."
      />
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <OrdersDataTable
        caption={caption}
        rows={display.rows}
        layout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        sort={tableSort}
        onSortColumn={viewModel.listLayout === "egestor" ? onSortColumn : undefined}
        onRowClick={onRowClick}
      />
      <TablePagination
        page={display.page}
        pageCount={display.pageCount}
        pageSize={pageSize}
        totalCount={display.totalCount}
        pageSizeOptions={ORDERS_CLIENT_PAGE_SIZE_OPTIONS}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}

function countForKindTab(items: readonly OrderListItem[], kindTabId: OrdersKindTabId): number {
  return filterOrdersByKindTab(items, kindTabId).length;
}

function countForSituacaoTab(
  items: readonly OrderListItem[],
  kindTabId: OrdersKindTabId,
  situacaoTabId: OrdersSituacaoTabId,
): number {
  return filterOrdersForListTabs(items, kindTabId, situacaoTabId).length;
}

export function OrdersWorkspace({ viewModel }: OrdersWorkspaceProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [productKey, setProductKey] = useState<OrderProductFilterKey>("");
  const [egestorSort, setEgestorSort] = useState<EgestorOrderListSort | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_ORDERS_CLIENT_PAGE_SIZE);
  const [kindTab, setKindTab] = useState<OrdersKindTabId>("todos");
  const [situacaoTab, setSituacaoTab] = useState<OrdersSituacaoTabId>("todos");

  const resetPage = useCallback(() => setPage(1), []);

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleProductKeyChange = (value: OrderProductFilterKey) => {
    setProductKey(value);
    setPage(1);
  };

  const handleSortColumn = useCallback((columnId: string) => {
    const key = orderListColumnIdToSortKey(columnId);
    if (!key) {
      return;
    }
    setEgestorSort((current) => toggleEgestorOrderListSort(current, key));
    setPage(1);
  }, []);

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const handleRowClick = useCallback(
    (row: OrderListItem) => {
      router.push(orderDetailPath(row.id));
    },
    [router],
  );

  const items = viewModel.items;
  const kindScopedItems = useMemo(
    () => filterOrdersByKindTab(items, kindTab),
    [items, kindTab],
  );
  const listRows = useMemo(
    () => filterOrdersForListTabs(items, kindTab, situacaoTab),
    [items, kindTab, situacaoTab],
  );

  const tabId = ordersListTabKey(kindTab, situacaoTab);
  const listCaption =
    kindTab === "todos" && situacaoTab === "todos"
      ? "Todos"
      : [kindTab, situacaoTab].filter((id) => id !== "todos").join(" · ");

  const listSourceLabel = viewModel.listSource === "catalog" ? "eGestor" : "Demonstração";
  const catalogMeta =
    viewModel.listSource === "catalog" && viewModel.catalogTotalCount > 0
      ? [{ label: "Registros", value: String(viewModel.catalogTotalCount) }]
      : [];

  const ordersPanelId = "orders-list-panel";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Vendas"
        title="Pedidos"
        description="Cada pedido gera uma OP por item e segue o fluxo configurado."
        meta={[{ label: "Origem", value: listSourceLabel }, ...catalogMeta]}
        actions={
          <>
            <Button variant="outline" iconLeft={<Download className="size-4" />} disabled>
              Exportar
            </Button>
            <Button iconLeft={<Plus className="size-4" />} disabled>
              Novo pedido
            </Button>
          </>
        }
      />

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
            aria-label="Buscar pedido"
            placeholder="Número do pedido ou cliente"
            className="pl-9"
            value={query}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>
        <Select
          aria-label="Filtrar por produto"
          options={productFilterOptions}
          value={productKey}
          onChange={(event) => handleProductKeyChange(event.target.value as OrderProductFilterKey)}
          className="@xl:w-56"
          disabled={viewModel.listSource === "catalog"}
        />
      </div>

      <div className="flex flex-col gap-4">
        <TabList
          label="Tipo de pedido"
          activeTab={kindTab}
          onTabChange={(tabId) => {
            setKindTab(tabId as OrdersKindTabId);
            resetPage();
          }}
          getTabControlsId={() => ordersPanelId}
          items={[
            { id: "todos", label: "Todos", count: countForKindTab(items, "todos") },
            { id: "vendas", label: "Vendas", count: countForKindTab(items, "vendas") },
            { id: "orcamento", label: "Orçamento", count: countForKindTab(items, "orcamento") },
            { id: "cancelados", label: "Cancelados", count: countForKindTab(items, "cancelados") },
          ]}
        />
        <TabList
          label="Situação da OS"
          activeTab={situacaoTab}
          onTabChange={(tabId) => {
            setSituacaoTab(tabId as OrdersSituacaoTabId);
            resetPage();
          }}
          getTabControlsId={() => ordersPanelId}
          items={[
            { id: "todos", label: "Todas", count: kindScopedItems.length },
            {
              id: "espera",
              label: "Em espera",
              count: countForSituacaoTab(items, kindTab, "espera"),
            },
            {
              id: "execucao",
              label: "Em execução",
              count: countForSituacaoTab(items, kindTab, "execucao"),
            },
            {
              id: "finalizado",
              label: "Finalizado",
              count: countForSituacaoTab(items, kindTab, "finalizado"),
            },
          ]}
        />
        <div
          role="tabpanel"
          id={ordersPanelId}
          tabIndex={0}
          className="focus-visible:outline-none"
        >
          <OrderListPanel
            tabId={tabId}
            caption={listCaption}
            rows={listRows}
            viewModel={viewModel}
            search={query}
            productKey={productKey}
            sort={egestorSort}
            page={page}
            pageSize={pageSize}
            onSortColumn={handleSortColumn}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            onRowClick={handleRowClick}
          />
        </div>
      </div>
    </div>
  );
}
