import { resolveListSellerDisplayName } from "@/domain/integrations/egestor/sales-order-list-snapshot";
import { egestorSaleKindLabels } from "@/domain/integrations/egestor/sale-kind";
import {
  EGESTOR_SITUACAO_OS_EM_ESPERA,
  EGESTOR_SITUACAO_OS_EM_EXECUCAO,
  EGESTOR_SITUACAO_OS_FINALIZADO,
} from "@/domain/integrations/egestor/situacao-os";
import { DEFAULT_EGESTOR_WEB_APP_BASE_URL } from "@/domain/integrations/egestor/web-app-url";
import type { OrderListRowEnriched } from "@/infrastructure/db/queries/list-orders-for-ui";
import { demoOrders } from "@/ui/features/showroom/showroom-fixtures";
import {
  formatOrderSaleDateLabel,
  formatOrderTotalBrl,
  resolveEgestorSituacaoOsTone,
} from "./format-order-list";
import { parseEgestorCodeSortKey } from "./order-list-query";
import { resolveOrderListStatus } from "./resolve-order-list-status";
import type {
  OrderListItem,
  OrderProductFilterKey,
  OrderWorkflowState,
  OrdersPageViewModel,
} from "./types";

function saleDateSortKeyFromIso(isoDate: string | null): number {
  if (!isoDate) {
    return 0;
  }
  const parsed = Date.parse(isoDate);
  return Number.isFinite(parsed) ? parsed : 0;
}

function totalSortKeyFromValor(valorTotal: string | null): number {
  if (valorTotal == null || valorTotal.trim() === "") {
    return Number.NEGATIVE_INFINITY;
  }
  const amount = Number.parseFloat(valorTotal);
  return Number.isFinite(amount) ? amount : Number.NEGATIVE_INFINITY;
}

const catalogNotices = {
  empty:
    "Pedidos do eGestor indisponíveis no momento — exibindo pedidos de demonstração.",
  partial: null,
} as const;

const catalogPlaceholders = {
  product: "Itens não importados",
  quantity: 0,
  progress: 0,
} as const;

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) {
    return "—";
  }
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}`;
}

function resolveEgestorCode(row: OrderListRowEnriched): string {
  if (row.egestorCodigo) {
    return row.egestorCodigo;
  }
  const match = /^PV-(\d+)$/.exec(row.number);
  return match?.[1] ?? row.number;
}

function resolveCustomerName(row: OrderListRowEnriched): string {
  return row.listCustomerName ?? row.customerName ?? row.payloadNomeContato ?? "Cliente não cadastrado";
}

function resolveSellerName(row: OrderListRowEnriched): string {
  return resolveListSellerDisplayName({
    listSellerName: row.listSellerName,
    egestorPayload: row.egestorPayload,
  });
}

function resolveTipoLabel(row: OrderListRowEnriched): string {
  if (row.saleKind != null) {
    return egestorSaleKindLabels[row.saleKind];
  }
  return "—";
}

function resolveSituacaoOsLabel(row: OrderListRowEnriched, egestorActive: boolean): string {
  const fromDb = row.egestorSituacaoOs?.trim();
  if (fromDb) {
    return fromDb;
  }
  if (!egestorActive) {
    return "Cancelado";
  }
  return "—";
}

function catalogRowToListItem(row: OrderListRowEnriched): OrderListItem {
  const due = formatDateLabel(row.dueDate ?? row.saleDate);
  const egestorActive = row.egestorActive ?? row.payloadAtivo ?? true;
  const status = resolveOrderListStatus({
    source: "catalog",
    mesStatus: row.mesStatus,
    saleKind: row.saleKind,
    egestorActive,
    demoWorkflowState: "waiting",
  });
  const situacaoOsLabel = resolveSituacaoOsLabel(row, egestorActive);
  const egestorCode = resolveEgestorCode(row);

  return {
    id: row.id,
    number: row.number,
    customer: resolveCustomerName(row),
    product: catalogPlaceholders.product,
    productFilterKey: "",
    quantity: catalogPlaceholders.quantity,
    progress: catalogPlaceholders.progress,
    state: status.workflowState,
    saleKind: row.saleKind,
    statusLabel: status.label,
    statusTone: status.tone,
    due,
    source: "catalog",
    egestorCode,
    egestorCodeSortKey: parseEgestorCodeSortKey(egestorCode),
    sellerName: resolveSellerName(row),
    saleDateLabel: formatOrderSaleDateLabel(row.saleDate),
    saleDateSortKey: saleDateSortKeyFromIso(row.saleDate),
    tipoLabel: resolveTipoLabel(row),
    situacaoOsLabel,
    situacaoOsTone: resolveEgestorSituacaoOsTone(situacaoOsLabel),
    totalLabel: formatOrderTotalBrl(row.valorTotal),
    totalSortKey: totalSortKeyFromValor(row.valorTotal),
  };
}

const demoProductFilterKey: Record<string, OrderProductFilterKey> = {
  "Montante novo": "montante",
  "Longarina nova": "longarina",
};

const demoSituacaoOsLabel: Record<OrderWorkflowState, string> = {
  waiting: EGESTOR_SITUACAO_OS_EM_ESPERA,
  active: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
  done: EGESTOR_SITUACAO_OS_FINALIZADO,
  blocked: "Cancelado",
};

function demoRowToListItem(row: (typeof demoOrders)[number]): OrderListItem {
  const status = resolveOrderListStatus({
    source: "demo",
    mesStatus: "draft",
    saleKind: null,
    egestorActive: true,
    demoWorkflowState: row.state,
  });
  return {
    id: row.id,
    number: row.number,
    customer: row.customer,
    product: row.product,
    productFilterKey: demoProductFilterKey[row.product] ?? "",
    quantity: row.quantity,
    progress: row.progress,
    state: status.workflowState,
    saleKind: null,
    statusLabel: status.label,
    statusTone: status.tone,
    due: row.due,
    source: "demo",
    egestorCode: row.number,
    egestorCodeSortKey: parseEgestorCodeSortKey(row.number),
    sellerName: "—",
    saleDateLabel: row.due,
    saleDateSortKey: 0,
    tipoLabel: "—",
    situacaoOsLabel: demoSituacaoOsLabel[row.state],
    situacaoOsTone: resolveEgestorSituacaoOsTone(demoSituacaoOsLabel[row.state]),
    totalLabel: "—",
    totalSortKey: Number.NEGATIVE_INFINITY,
  };
}

export function buildOrdersPageViewModel(
  catalogRows: readonly OrderListRowEnriched[],
  catalogTotalCount: number,
): OrdersPageViewModel {
  const hasCatalog = catalogRows.length > 0;
  const items: OrderListItem[] = hasCatalog
    ? catalogRows.map(catalogRowToListItem)
    : demoOrders.map(demoRowToListItem);

  return {
    listSource: hasCatalog ? "catalog" : "demo",
    listLayout: hasCatalog ? "egestor" : "workflow",
    listNotice: hasCatalog ? catalogNotices.partial : catalogNotices.empty,
    items,
    catalogTotalCount: hasCatalog ? catalogTotalCount : 0,
    egestorWebAppBaseUrl: DEFAULT_EGESTOR_WEB_APP_BASE_URL,
  };
}
